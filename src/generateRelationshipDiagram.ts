interface RunValues {
  solutionName?: string;
  logicalName?: string;
}

export async function run(values: RunValues): Promise<any> {
  const solutionName = values.solutionName?.trim();
  const tableFilter = values.logicalName?.trim()?.toLowerCase() || null;

  if (!solutionName) throw new Error("Solution name is required.");

  const win = window as any;
  const XrmContext = win.Xrm || win.parent?.Xrm || win.top?.Xrm;
  if (!XrmContext) throw new Error("Xrm not available. Run inside Dynamics 365 CE page.");

  const baseUrl: string = XrmContext.Utility.getGlobalContext().getClientUrl() + "/api/data/v9.2";

  async function fetchJson(url: string): Promise<any> {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error?.message || res.statusText);
    return json;
  }

  // ── 1) Resolve solution ───────────────────────────────────────────────────
  const solRes = await fetchJson(
    `${baseUrl}/solutions?$select=solutionid,friendlyname,uniquename` +
    `&$filter=uniquename eq '${solutionName}' or friendlyname eq '${solutionName}'`
  );
  if (!solRes.value?.length) throw new Error(`Solution '${solutionName}' not found.`);
  const sol = solRes.value[0];
  const solId: string = sol.solutionid.replace(/[{}]/g, "");

  // ── 2) Get entity MetadataIds in the solution (componenttype=1) ───────────
  const entityCompRes = await fetchJson(
    `${baseUrl}/solutioncomponents?$select=objectid` +
    `&$filter=_solutionid_value eq ${solId} and componenttype eq 1`
  );
  const entityMetadataIds = new Set<string>(
    (entityCompRes.value || [])
      .map((c: any) => c.objectid?.replace(/[{}]/g, "").toLowerCase())
      .filter(Boolean)
  );
  if (!entityMetadataIds.size) throw new Error("No entity components found in this solution.");

  // ── 3) Resolve MetadataIds → LogicalNames (lightweight fetch of all entities) ─
  const allEntitiesRes = await fetchJson(`${baseUrl}/EntityDefinitions?$select=LogicalName,MetadataId`);
  const solutionTables = new Set<string>();
  for (const e of allEntitiesRes.value || []) {
    const mid = e.MetadataId?.replace(/[{}]/g, "").toLowerCase();
    if (entityMetadataIds.has(mid)) solutionTables.add(e.LogicalName.toLowerCase());
  }
  if (!solutionTables.size) throw new Error("Could not resolve entity names for solution components.");

  if (tableFilter && !solutionTables.has(tableFilter)) {
    throw new Error(`Table '${tableFilter}' is not part of solution '${solutionName}'.`);
  }

  // ── 4) Fetch N:1 + N:N relationships for every solution table (parallel batches) ─
  // We always process ALL solution tables so relationships are complete in both directions.
  const displayNameMap: Record<string, string> = {};
  const n1Rels: any[] = [];
  const nnRels: any[] = [];

  // Schema name patterns for D365 system/audit/ownership/activity-party noise - excluded from diagram
  const SYSTEM_SCHEMA_PATTERNS: RegExp[] = [
    // Standard audit fields (lk_ prefix)
    /^lk_.+_createdby$/i,
    /^lk_.+_modifiedby$/i,
    /^lk_.+_createdonbehalfby$/i,
    /^lk_.+_modifiedonbehalfby$/i,
    // Ownership - user
    /^user_/i,                          // user_accounts, user_cxe_award, ...
    /^system_user_/i,
    /_systemuser_/i,                    // cxe_entity_systemuser_createdby, ...
    // Ownership - team
    /^team_/i,                          // team_accounts, team_leads, ...
    /_owningteam$/i,                    // cxe_entity_team_owningteam
    // Ownership - other
    /^owner_/i,
    /^business_unit_/i,
    /^organization_/i,
    /^transactioncurrency_/i,
    // Activity party - these appear on every entity and add no domain signal
    /.+_Appointments$/i,
    /.+_Phone[Cc]alls$/i,
    /.+_Tasks$/i,
    /.+_connections[12]$/i,
    /.+_IncidentResolutions$/i,
  ];
  const isSystemRel = (schemaName: string): boolean =>
    SYSTEM_SCHEMA_PATTERNS.some((re) => re.test(schemaName));

  const BATCH = 8;
  const tableList = [...solutionTables];

  for (let i = 0; i < tableList.length; i += BATCH) {
    const batch = tableList.slice(i, i + BATCH);
    const results = await Promise.all(
      batch.map((table: string) =>
        fetchJson(
          `${baseUrl}/EntityDefinitions(LogicalName='${table}')?$select=LogicalName,DisplayName` +
          `&$expand=ManyToOneRelationships($select=SchemaName,MetadataId,ReferencedEntity,ReferencingEntity,ReferencingAttribute),` +
          `ManyToManyRelationships($select=SchemaName,MetadataId,Entity1LogicalName,Entity2LogicalName)`
        ).catch(() => null)
      )
    );

    for (const meta of results) {
      if (!meta) continue;

      // Store display name for this table
      const label: string = meta.DisplayName?.UserLocalizedLabel?.Label || meta.LogicalName;
      displayNameMap[meta.LogicalName] = label.replace(/\s+/g, "");

      // N:1 (lookups): only include if both tables are in the solution and not a system/audit relationship
      for (const r of meta.ManyToOneRelationships || []) {
        const parent = r.ReferencedEntity?.toLowerCase();
        const child  = r.ReferencingEntity?.toLowerCase();
        if (parent && child && parent !== child && solutionTables.has(parent) && solutionTables.has(child) && !isSystemRel(r.SchemaName)) {
          n1Rels.push(r);
        }
      }

      // N:N: only include if BOTH tables are in the solution
      for (const r of meta.ManyToManyRelationships || []) {
        const e1 = r.Entity1LogicalName?.toLowerCase();
        const e2 = r.Entity2LogicalName?.toLowerCase();
        if (e1 && e2 && solutionTables.has(e1) && solutionTables.has(e2)) {
          nnRels.push(r);
        }
      }
    }
  }

  // ── 5) Deduplicate ────────────────────────────────────────────────────────
  // N:1 - same SchemaName will appear when we process both the child and parent table
  const seenN1 = new Set<string>();
  const uniqueN1: any[] = [];
  for (const r of n1Rels) {
    if (!seenN1.has(r.SchemaName)) { seenN1.add(r.SchemaName); uniqueN1.push(r); }
  }

  // N:N - same SchemaName appears for both sides
  const seenNN = new Set<string>();
  const uniqueNN: any[] = [];
  for (const r of nnRels) {
    if (!seenNN.has(r.SchemaName)) { seenNN.add(r.SchemaName); uniqueNN.push(r); }
  }

  // ── 6) Apply table filter if specified ────────────────────────────────────
  const filteredN1 = tableFilter
    ? uniqueN1.filter((r: any) =>
        r.ReferencedEntity?.toLowerCase() === tableFilter ||
        r.ReferencingEntity?.toLowerCase() === tableFilter
      )
    : uniqueN1;

  const filteredNN = tableFilter
    ? uniqueNN.filter((r: any) =>
        r.Entity1LogicalName?.toLowerCase() === tableFilter ||
        r.Entity2LogicalName?.toLowerCase() === tableFilter
      )
    : uniqueNN;

  if (!filteredN1.length && !filteredNN.length) {
    throw new Error(
      tableFilter
        ? `No relationships found for '${tableFilter}' within solution '${solutionName}'.`
        : `No relationships found between tables in solution '${solutionName}'.`
    );
  }

  // ── 7) Build Mermaid ER diagram ───────────────────────────────────────────
  const getDisp = (name: string): string => {
    const label = displayNameMap[name] || name.charAt(0).toUpperCase() + name.slice(1);
    // Mermaid entity names must be alphanumeric - strip spaces, hyphens, dots, slashes, brackets
    return label.replace(/[^a-zA-Z0-9_]/g, "");
  };

  // Split N:1 into Many-to-One (focal table is the child) and One-to-Many (focal table is the parent)
  const m1Rels: any[] = [];
  const o1Rels: any[] = [];
  for (const r of filteredN1) {
    const parent = r.ReferencedEntity;
    const child  = r.ReferencingEntity;
    if (!parent || !child) continue;
    if (tableFilter && child.toLowerCase() === tableFilter) {
      m1Rels.push(r);
    } else {
      o1Rels.push(r);
    }
  }

  // Sort each group alphabetically by the second (right-side) table display name
  m1Rels.sort((a, b) => getDisp(a.ReferencedEntity).localeCompare(getDisp(b.ReferencedEntity)));
  o1Rels.sort((a, b) => getDisp(a.ReferencingEntity).localeCompare(getDisp(b.ReferencingEntity)));

  // No-filter: sort all N:1 by parent (left) then child (right)
  const allN1Sorted = !tableFilter
    ? [...filteredN1].sort((a, b) => {
        const pa = getDisp(a.ReferencedEntity), pb = getDisp(b.ReferencedEntity);
        return pa !== pb ? pa.localeCompare(pb) : getDisp(a.ReferencingEntity).localeCompare(getDisp(b.ReferencingEntity));
      })
    : [];

  const sortedNN = [...filteredNN].sort((a, b) => {
    if (tableFilter) {
      // Filtered: sort by right side (the non-focal table)
      const rightA = a.Entity2LogicalName?.toLowerCase() === tableFilter ? a.Entity1LogicalName : a.Entity2LogicalName;
      const rightB = b.Entity2LogicalName?.toLowerCase() === tableFilter ? b.Entity1LogicalName : b.Entity2LogicalName;
      return getDisp(rightA || "").localeCompare(getDisp(rightB || ""));
    } else {
      // No filter: sort by left (Entity1) then right (Entity2)
      const la = getDisp(a.Entity1LogicalName || ""), lb = getDisp(b.Entity1LogicalName || "");
      return la !== lb ? la.localeCompare(lb) : getDisp(a.Entity2LogicalName || "").localeCompare(getDisp(b.Entity2LogicalName || ""));
    }
  });

  let diagram = "erDiagram\n";

  if (tableFilter) {
    // Filtered mode: M:1 group → 1:M group → N:N group
    if (m1Rels.length) {
      for (const r of m1Rels) {
        diagram += `  ${getDisp(r.ReferencingEntity)} o{--|| ${getDisp(r.ReferencedEntity)} : "${r.SchemaName}"\n`;
      }
      diagram += "\n";
    }

    if (o1Rels.length) {
      for (const r of o1Rels) {
        diagram += `  ${getDisp(r.ReferencedEntity)} ||--o{ ${getDisp(r.ReferencingEntity)} : "${r.SchemaName}"\n`;
      }
      diagram += "\n";
    }
  } else {
    // No-filter mode: single N:1 group sorted by parent → child
    if (allN1Sorted.length) {
      for (const r of allN1Sorted) {
        diagram += `  ${getDisp(r.ReferencedEntity)} ||--o{ ${getDisp(r.ReferencingEntity)} : "${r.SchemaName}"\n`;
      }
      diagram += "\n";
    }
  }

  // Many-to-Many group (both modes)
  if (sortedNN.length) {
    for (const r of sortedNN) {
      const e1 = r.Entity1LogicalName;
      const e2 = r.Entity2LogicalName;
      if (!e1 || !e2) continue;
      const left  = tableFilter && e2.toLowerCase() === tableFilter ? e2 : e1;
      const right = left === e2 ? e1 : e2;
      diagram += `  ${getDisp(left)} }o--o{ ${getDisp(right)} : "${r.SchemaName}"\n`;
    }
    diagram += "\n";
  }

  try { await navigator.clipboard.writeText(diagram); } catch {}

  return diagram;
}
