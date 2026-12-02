

interface RunValues {
  fetchXml?: string;
}

interface FxField { okey: string; attrName: string; linkAlias?: string; linkEntity?: string; }
interface FxLinkEntity { alias: string; logicalName: string; }

function parseFetchFields(xml: string): { fields: FxField[]; linkEntities: FxLinkEntity[] } {
  try {
    const doc = new DOMParser().parseFromString(xml, "text/xml");
    const entityEl = doc.getElementsByTagName("entity")[0];
    if (!entityEl) return { fields: [], linkEntities: [] };
    const fields: FxField[] = [];
    const linkEntities: FxLinkEntity[] = [];

    function walk(el: Element, linkAlias?: string, linkEntity?: string): void {
      for (const child of Array.from(el.children)) {
        if (child.tagName === "attribute") {
          const attrName = child.getAttribute("name") || "";
          const alias = child.getAttribute("alias") || "";
          const okey = linkAlias ? `${linkAlias}.${attrName}` : (alias || attrName);
          if (attrName) fields.push({ okey, attrName, linkAlias, linkEntity });
        } else if (child.tagName === "link-entity") {
          const leName = child.getAttribute("name") || "";
          const leAlias = child.getAttribute("alias") || leName;
          if (leName) { linkEntities.push({ alias: leAlias, logicalName: leName }); walk(child, leAlias, leName); }
        }
      }
    }

    walk(entityEl);
    return { fields, linkEntities };
  } catch {
    return { fields: [], linkEntities: [] };
  }
}

export async function run({ fetchXml }: RunValues = {}): Promise<any> {
  try {
    const win = window as any;
    const Xrm = win.Xrm || win.parent?.Xrm || win.top?.Xrm;
    if (!Xrm) throw new Error("❌ Xrm context not found. Please open inside a Dynamics 365 CE page.");

    const RAW_PREFIX = '<!--raw-->';
    const isRaw = (fetchXml || '').startsWith(RAW_PREFIX);
    if (isRaw) fetchXml = fetchXml!.slice(RAW_PREFIX.length);

    if (!fetchXml?.trim()) throw new Error("⚠️ Please enter a FetchXML query.");
    const clientUrl: string = Xrm.Utility.getGlobalContext().getClientUrl();

    // --- Parse entity name ---
    const getEntityName = (xml: string): string | null => {
      try {
        const doc = new DOMParser().parseFromString(xml, "text/xml");
        return doc.getElementsByTagName("entity")[0]?.getAttribute("name") ?? null;
      } catch {
        const m = xml.match(/<\s*entity\b[^>]*\bname\s*=\s*(['"])([^'"]+)\1/i);
        return m ? m[2] : null;
      }
    };

    const entity = getEntityName(fetchXml);
    if (!entity) throw new Error("⚠️ Could not detect <entity name='...'> in FetchXML.");

    const stripBraces = (g: any): string => String(g ?? "").replace(/[{}]/g, "");
    const urlRecord = (id: string, etn: string): string =>
      `${clientUrl}/main.aspx?etn=${encodeURIComponent(etn)}&pagetype=entityrecord&id=${stripBraces(id)}`;

    // --- Entity metadata ---
    const metaRes = await fetch(
      `${clientUrl}/api/data/v9.2/EntityDefinitions(LogicalName='${encodeURIComponent(entity)}')` +
      `?$select=PrimaryIdAttribute,PrimaryNameAttribute`,
      { headers: { Accept: "application/json" }, credentials: "include" }
    );
    if (!metaRes.ok) throw new Error("Failed to read entity metadata.");
    const meta = await metaRes.json();
    const primaryIdAttr: string = meta?.PrimaryIdAttribute || "";
    const primaryNameAttr: string = meta?.PrimaryNameAttribute || "";

    // --- Parse FetchXML field order and link-entity structure ---
    const { fields: fxFields, linkEntities } = parseFetchFields(fetchXml);
    const odataHeaders = { Accept: "application/json", "OData-MaxVersion": "4.0", "OData-Version": "4.0" };
    const odataOpts: RequestInit = { headers: odataHeaders, credentials: "include" };

    // --- Attribute display names (nice mode only) ---
    const attrDisplayMap = new Map<string, string>();   // logicalname → Display Name (main entity)
    const linkColNameMap = new Map<string, string>();   // "alias.attrlogical" → "Display Name (Entity)"

    if (!isRaw) {
      const enc = encodeURIComponent(entity);

      const mainAttrP = (async () => {
        try {
          const r = await fetch(`${clientUrl}/api/data/v9.2/EntityDefinitions(LogicalName='${enc}')/Attributes?$select=LogicalName,DisplayName`, odataOpts);
          if (r.ok) {
            const d = await r.json();
            for (const a of (d.value || [])) {
              attrDisplayMap.set((a.LogicalName as string).toLowerCase(), a.DisplayName?.UserLocalizedLabel?.Label || a.LogicalName);
            }
          }
        } catch {}
      })();

      const linkPs = linkEntities.map(le => (async () => {
        try {
          const enc2 = encodeURIComponent(le.logicalName);
          const [entR, attrR] = await Promise.all([
            fetch(`${clientUrl}/api/data/v9.2/EntityDefinitions(LogicalName='${enc2}')?$select=DisplayName`, odataOpts),
            fetch(`${clientUrl}/api/data/v9.2/EntityDefinitions(LogicalName='${enc2}')/Attributes?$select=LogicalName,DisplayName`, odataOpts),
          ]);
          const entDisplay: string = entR.ok ? ((await entR.json())?.DisplayName?.UserLocalizedLabel?.Label || le.logicalName) : le.logicalName;
          if (attrR.ok) {
            const ad = await attrR.json();
            for (const a of (ad.value || [])) {
              const attrDisp: string = a.DisplayName?.UserLocalizedLabel?.Label || a.LogicalName;
              linkColNameMap.set(`${le.alias}.${a.LogicalName}`.toLowerCase(), `${attrDisp} (${entDisplay})`);
            }
          }
        } catch {}
      })());

      await Promise.all([mainAttrP, ...linkPs]);
    }

    // --- Fetch results ---
    const doc2 = new DOMParser().parseFromString(fetchXml, "text/xml");
    const fetchEl = doc2.getElementsByTagName("fetch")[0];
    const fxCount = fetchEl?.getAttribute("count");
    const hasPaging = !!fxCount || fetchEl?.hasAttribute("page");
    const maxPageSize = fxCount ? parseInt(fxCount, 10) : 5000;

    const all: any[] = [];
    let next: string | null = `?fetchXml=${encodeURIComponent(fetchXml)}`;
    const t0 = performance.now();
    while (next) {
      const res: any = await Xrm.WebApi.retrieveMultipleRecords(entity, next, maxPageSize);
      all.push(...(res.entities || []));
      next = hasPaging ? null : (res.nextLink || res["@odata.nextLink"] || null);
    }
    const retrieveSeconds = ((performance.now() - t0) / 1000).toFixed(2);

    // --- Build rows ---
    const rows = (all || []).map((o: any) => {
      const r: Record<string, any> = {};

      const idVal: string = primaryIdAttr ? String(o?.[primaryIdAttr] ?? "") : "";
      const nameVal: string = primaryNameAttr ? String(o?.[primaryNameAttr] ?? "") : "";

      r["Record"] = idVal
        ? `<a href="${urlRecord(idVal, entity)}" target="_blank" class="link-cell">${nameVal || "Open"}</a>`
        : "";

      if (isRaw) {
        // ── Raw mode: FetchXML field order ────────────────────────────────
        const rawMap = new Map<string, any>();
        // Keep raw (pre-transform) values so we can detect ISO dates for sort keys
        const rawMapOrig = new Map<string, any>();
        // Explicitly capture etag first (may not appear in Object.entries)
        const etag = (o as any)['@odata.etag'];
        if (etag != null) r['@odata.etag'] = etag;

        for (const [k, v] of Object.entries(o || {})) {
          if (primaryIdAttr && k.toLowerCase() === primaryIdAttr.toLowerCase()) continue;
          if (k === '@odata.etag') continue; // already added above
          rawMapOrig.set(k, v);
          rawMap.set(k, v && typeof v === "object"
            ? (v as any).name || (v as any).FormattedValue || JSON.stringify(v) : v);
        }
        for (const fxf of fxFields) {
          const k1 = fxf.okey;
          const k2 = `_${fxf.attrName}_value`;
          const key = rawMap.has(k1) ? k1 : rawMap.has(k2) ? k2 : null;
          if (key) { r[key] = rawMap.get(key); rawMap.delete(key); }
        }
        // For OData FormattedValue annotation columns (e.g. createdon@OData...FormattedValue),
        // store the raw ISO date as a sort key so the smart sort uses true date comparison
        for (const [k] of rawMap) {
          if (k.includes('@OData.Community.Display.V1.FormattedValue')) {
            const baseKey = k.split('@')[0];
            const rawVal = rawMapOrig.get(baseKey);
            if (typeof rawVal === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(rawVal)) {
              r[`__sort_${k}`] = rawVal;
            }
          }
        }
        for (const [k, v] of rawMap) r[k] = v;

      } else {
        // ── Nice mode ─────────────────────────────────────────────────────
        // Collect OData annotations keyed by field
        const ann: Record<string, Record<string, any>> = {};
        for (const k of Object.keys(o || {})) {
          if (!k.includes("@")) continue;
          const atIdx = k.indexOf("@");
          const field = k.slice(0, atIdx);
          const type  = k.slice(atIdx + 1);
          if (!ann[field]) ann[field] = {};
          ann[field][type] = o[k];
        }

        // Compute colName/cellValue for every data field
        const isIsoDate = (val: any): boolean =>
          typeof val === "string" && /^\d{4}-\d{2}-\d{2}T/.test(val);

        const fieldMap = new Map<string, { colName: string; cellValue: any; rawValue: any }>();
        for (const [k, v] of Object.entries(o || {})) {
          if (k.includes("@")) continue;
          if (primaryIdAttr && k.toLowerCase() === primaryIdAttr.toLowerCase()) continue;

          const fieldAnn = ann[k] || {};
          const formatted: string | undefined = fieldAnn["OData.Community.Display.V1.FormattedValue"];
          const lookupEntity: string | undefined = fieldAnn["Microsoft.Dynamics.CRM.lookuplogicalname"];
          let colName: string;
          let cellValue: any;

          if (k.startsWith("_") && k.endsWith("_value")) {
            const attrLogical = k.slice(1, -6).toLowerCase();
            colName = attrDisplayMap.get(attrLogical) || attrLogical;
            const guid = stripBraces(String(v ?? ""));
            const displayName = formatted || guid;
            cellValue = lookupEntity && guid
              ? `<a href="${urlRecord(guid, lookupEntity)}" target="_blank" class="link-cell">${displayName}</a>`
              : displayName;
          } else if (k.includes(".")) {
            // Link-entity field: alias.attrname → "Display Name (Entity)"
            colName = linkColNameMap.get(k.toLowerCase()) || k;
            cellValue = formatted !== undefined ? formatted
              : v && typeof v === "object" ? (v as any).name || (v as any).FormattedValue || JSON.stringify(v)
              : v;
          } else {
            colName = attrDisplayMap.get(k.toLowerCase()) || k;
            cellValue = formatted !== undefined ? formatted
              : v && typeof v === "object" ? (v as any).name || (v as any).FormattedValue || JSON.stringify(v)
              : v;
          }

          fieldMap.set(k.toLowerCase(), { colName, cellValue, rawValue: v });
        }

        // Insert in FetchXML order, then any extras.
        // Lookup attrs come back as _attrname_value in OData, so try that variant too.
        for (const fxf of fxFields) {
          const k1 = fxf.okey.toLowerCase();
          const k2 = `_${fxf.attrName}_value`.toLowerCase();
          const e = fieldMap.get(k1) ?? fieldMap.get(k2);
          if (e) {
            r[e.colName] = e.cellValue;
            if (isIsoDate(e.rawValue)) r[`__sort_${e.colName}`] = e.rawValue;
            fieldMap.delete(k1); fieldMap.delete(k2);
          }
        }
        for (const [, e] of fieldMap) {
          r[e.colName] = e.cellValue;
          if (isIsoDate(e.rawValue)) r[`__sort_${e.colName}`] = e.rawValue;
        }
      }

      return r;
    });

    // Build columnOrder from FetchXML field sequence so the grid always respects it,
    // even when early rows have null values that cause columns to be discovered late.
    const columnOrder: string[] = isRaw ? ["Record", "@odata.etag"] : ["Record"];
    for (const fxf of fxFields) {
      if (isRaw) {
        // Raw mode uses OData keys; lookups come back as _attrname_value, add both variants
        columnOrder.push(fxf.okey);
        if (!fxf.linkAlias) columnOrder.push(`_${fxf.attrName}_value`);
      } else {
        const colName = fxf.linkAlias
          ? (linkColNameMap.get(fxf.okey.toLowerCase()) || fxf.okey)
          : (attrDisplayMap.get(fxf.attrName.toLowerCase()) || fxf.attrName);
        if (!columnOrder.includes(colName)) columnOrder.push(colName);
      }
    }

    const label = isRaw ? "Raw Result" : "Result";
    return {
      __type: "interactiveTables",
      meta: { retrievedSeconds: Number(retrieveSeconds), total: all.length, entity },
      tables: [{
        datasetName: label,
        gridOptions: {
          allowHtml: true,
          showRenderTime: true,
          enableSearch: true,
          enableFilters: true,
          enableSorting: true,
          enableResizing: true,
          collapsed: false,
          columnOrder,
        },
        rows,
      }],
    };
  } catch (err: any) {
    return `<div class="error-box">❌ Error: ${err.message}</div>`;
  }
}

// ── Builder metadata helpers ─────────────────────────────────────────────────

export async function fetchEntities(): Promise<{ name: string; display: string }[]> {
  try {
    const win = window as any;
    const Xrm = win.Xrm || win.parent?.Xrm || win.top?.Xrm;
    if (!Xrm) return [];

    win.__d365_fxb_entities ||= null;
    if (win.__d365_fxb_entities) return win.__d365_fxb_entities;

    const clientUrl: string = Xrm.Utility.getGlobalContext().getClientUrl();
    const headers = { Accept: "application/json", "OData-MaxVersion": "4.0", "OData-Version": "4.0" };
    const url = `${clientUrl}/api/data/v9.2/EntityDefinitions?$select=LogicalName,DisplayName&$filter=IsValidForAdvancedFind eq true`;
    const res = await fetch(url, { headers, credentials: "include" });
    if (!res.ok) return [];
    const data = await res.json();

    const entities: { name: string; display: string }[] = (data.value || [])
      .map((e: any) => ({
        name: e.LogicalName as string,
        display: (e.DisplayName?.UserLocalizedLabel?.Label || e.DisplayName?.LocalizedLabels?.[0]?.Label || e.LogicalName) as string,
      }))
      .sort((a: { display: string }, b: { display: string }) => a.display.localeCompare(b.display));

    win.__d365_fxb_entities = entities;
    return entities;
  } catch {
    return [];
  }
}

export async function fetchEntityMeta({ logicalName }: { logicalName: string }): Promise<{
  attrs: { n: string; d: string; t: string; targets?: string[] }[];
  rels: {
    kind: 'N:1' | '1:N' | 'N:N';
    name: string; display: string; fromAttr: string; toEntity: string; toAttr: string;
    intersectEntity?: string; intersectFromAttr?: string; intersectToAttr?: string;
  }[];
  views?: { id: string; name: string; type: string; fx: string }[];
  primaryName?: string;
  primaryId?: string;
}> {
  const empty = { attrs: [], rels: [], views: [], primaryName: '', primaryId: '' };
  try {
    const win = window as any;
    const Xrm = win.Xrm || win.parent?.Xrm || win.top?.Xrm;
    if (!Xrm) return empty;

    const clientUrl: string = Xrm.Utility.getGlobalContext().getClientUrl();
    const base = `${clientUrl}/api/data/v9.2`;
    const enc = encodeURIComponent(logicalName);
    const headers = { Accept: "application/json", "OData-MaxVersion": "4.0", "OData-Version": "4.0" };
    const opts: RequestInit = { headers, credentials: "include" };

    // Start lookup-targets + entity primary name fetch independently - failures must not block main data.
    const lkAttrsPromise: Promise<{ value: any[] }> = fetch(
      `${base}/EntityDefinitions(LogicalName='${enc}')/Attributes/Microsoft.Dynamics.CRM.LookupAttributeMetadata?$select=LogicalName,Targets`,
      opts
    ).then(r => r.ok ? r.json() : { value: [] }).catch(() => ({ value: [] }));

    const primaryMetaPromise: Promise<{ primaryName: string; primaryId: string }> = fetch(
      `${base}/EntityDefinitions(LogicalName='${enc}')?$select=PrimaryNameAttribute,PrimaryIdAttribute`,
      opts
    ).then(r => r.ok ? r.json() : {}).then((j: any) => ({
      primaryName: (j?.PrimaryNameAttribute as string) || '',
      primaryId: (j?.PrimaryIdAttribute as string) || '',
    })).catch(() => ({ primaryName: '', primaryId: '' }));

    // Critical fetches: attributes and all three relationship types in parallel.
    const [attrsRes, otnRes, ntoRes, ntnRes] = await Promise.all([
      fetch(`${base}/EntityDefinitions(LogicalName='${enc}')/Attributes?$select=LogicalName,DisplayName,AttributeType,AttributeTypeName,IsValidForAdvancedFind,IsPrimaryName&$filter=IsValidForAdvancedFind/Value eq true`, opts),
      fetch(`${base}/EntityDefinitions(LogicalName='${enc}')/OneToManyRelationships?$select=SchemaName,ReferencingEntity,ReferencingAttribute,ReferencedAttribute`, opts),
      fetch(`${base}/EntityDefinitions(LogicalName='${enc}')/ManyToOneRelationships?$select=SchemaName,ReferencedEntity,ReferencingAttribute,ReferencedAttribute`, opts),
      fetch(`${base}/EntityDefinitions(LogicalName='${enc}')/ManyToManyRelationships?$select=SchemaName,IntersectEntityName,Entity1LogicalName,Entity2LogicalName,Entity1IntersectAttribute,Entity2IntersectAttribute`, opts),
    ]);

    const attrsData = attrsRes.ok ? await attrsRes.json() : { value: [] };
    const otnData   = otnRes.ok   ? await otnRes.json()   : { value: [] };
    const ntoData   = ntoRes.ok   ? await ntoRes.json()   : { value: [] };
    const ntnData   = ntnRes.ok   ? await ntnRes.json()   : { value: [] };

    // Fetch system views (savedqueries) and personal views (userqueries) in parallel.
    // returnedtypecode on savedquery/userquery is Edm.String - filter by logical name directly.
    const views: { id: string; name: string; type: string; fx: string }[] = [];
    try {
      const safeEnt = logicalName.replace(/'/g, "''");
      const vFilter = `?$select=savedqueryid,name,fetchxml&$filter=returnedtypecode eq '${safeEnt}' and statecode eq 0 and querytype eq 0&$orderby=name`;
      const uFilter = `?$select=userqueryid,name,fetchxml&$filter=returnedtypecode eq '${safeEnt}' and statecode eq 0 and querytype eq 0&$orderby=name`;
      const [sysResult, userResult] = await Promise.allSettled([
        (Xrm.WebApi.retrieveMultipleRecords("savedquery", vFilter) as Promise<any>),
        (Xrm.WebApi.retrieveMultipleRecords("userquery", uFilter) as Promise<any>),
      ]);
      if (sysResult.status === "fulfilled") {
        for (const v of ((sysResult.value as any).entities || [])) {
          if (v.fetchxml) views.push({ id: v.savedqueryid, name: v.name, type: "S", fx: v.fetchxml });
        }
      }
      if (userResult.status === "fulfilled") {
        for (const v of ((userResult.value as any).entities || [])) {
          if (v.fetchxml) views.push({ id: v.userqueryid, name: `★ ${v.name}`, type: "P", fx: v.fetchxml });
        }
      }
      // Sort: system views first, then personal, both alphabetical.
      views.sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === "S" ? -1 : 1));
    } catch { /* views are best-effort; attrs/rels continue regardless */ }

    // Await lookup targets - already running since before the main batch.
    const lkAttrsData = await lkAttrsPromise;
    const targetsMap = new Map<string, string[]>();
    for (const a of (lkAttrsData.value || [])) {
      if (a.LogicalName && Array.isArray(a.Targets) && a.Targets.length) {
        targetsMap.set(a.LogicalName as string, a.Targets as string[]);
      }
    }

    const { primaryName, primaryId } = await primaryMetaPromise;
    const attrs: { n: string; d: string; t: string; targets?: string[]; primary?: boolean }[] = (attrsData.value || []).map((a: any) => {
      const entry: { n: string; d: string; t: string; targets?: string[]; primary?: boolean } = {
        n: a.LogicalName as string,
        d: (a.DisplayName?.UserLocalizedLabel?.Label || a.DisplayName?.LocalizedLabels?.[0]?.Label || a.LogicalName) as string,
        t: (a.AttributeTypeName?.Value === "MultiSelectPicklistType" ? "MultiSelectPicklist" : a.AttributeType || "String") as string,
      };
      if (primaryName && a.LogicalName === primaryName) entry.primary = true;
      const tgts = targetsMap.get(a.LogicalName);
      if (tgts) entry.targets = tgts;
      return entry;
    });

    // 1:N - current entity is the "one"; related entity is the "many"
    const oneToMany = (otnData.value || []).map((r: any) => ({
      kind: '1:N' as const,
      name: r.SchemaName as string,
      display: r.ReferencingEntity as string,
      fromAttr: r.ReferencedAttribute as string,
      toEntity: r.ReferencingEntity as string,
      toAttr: r.ReferencingAttribute as string,
    }));

    // N:1 - current entity is the "many"; related entity is the "one"
    const manyToOne = (ntoData.value || []).map((r: any) => ({
      kind: 'N:1' as const,
      name: r.SchemaName as string,
      display: r.ReferencedEntity as string,
      fromAttr: r.ReferencingAttribute as string,
      toEntity: r.ReferencedEntity as string,
      toAttr: r.ReferencedAttribute as string,
    }));

    // N:N - many-to-many via intersect table
    const manyToMany = (ntnData.value || []).flatMap((r: any) => {
      const results = [];
      const isEnt1 = (r.Entity1LogicalName as string).toLowerCase() === logicalName.toLowerCase();
      const isEnt2 = (r.Entity2LogicalName as string).toLowerCase() === logicalName.toLowerCase();
      // An entity can appear on both sides (self-referential); handle each direction
      if (isEnt1) {
        results.push({
          kind: 'N:N' as const,
          name: r.SchemaName as string,
          display: r.Entity2LogicalName as string,
          fromAttr: primaryId || (r.Entity1IntersectAttribute as string),
          toEntity: r.Entity2LogicalName as string,
          toAttr: r.Entity2IntersectAttribute as string,
          intersectEntity: r.IntersectEntityName as string,
          intersectFromAttr: r.Entity1IntersectAttribute as string,
          intersectToAttr: r.Entity2IntersectAttribute as string,
        });
      }
      if (isEnt2 && !isEnt1) {
        results.push({
          kind: 'N:N' as const,
          name: r.SchemaName as string,
          display: r.Entity1LogicalName as string,
          fromAttr: primaryId || (r.Entity2IntersectAttribute as string),
          toEntity: r.Entity1LogicalName as string,
          toAttr: r.Entity1IntersectAttribute as string,
          intersectEntity: r.IntersectEntityName as string,
          intersectFromAttr: r.Entity2IntersectAttribute as string,
          intersectToAttr: r.Entity1IntersectAttribute as string,
        });
      }
      return results;
    });

    const rels = [...manyToOne, ...oneToMany, ...manyToMany];
    return { attrs, rels, views, primaryName, primaryId };
  } catch {
    return empty;
  }
}

// ── Option set values ─────────────────────────────────────────────────────────
// Returns {v: integer value, l: display label} pairs for Picklist/State/Status/MultiSelectPicklist.
export async function fetchAttrOptions({ entityName, attrName }: { entityName: string; attrName: string }): Promise<{ v: number; l: string }[]> {
  try {
    const win = window as any;
    const Xrm = win.Xrm || win.parent?.Xrm || win.top?.Xrm;
    if (!Xrm) return [];

    // Virtual name attributes (e.g. statuscodename) must be resolved to their base attribute (statuscode)
    if (attrName.endsWith('name') && attrName.length > 4) attrName = attrName.slice(0, -4);

    const clientUrl: string = Xrm.Utility.getGlobalContext().getClientUrl();
    const base = `${clientUrl}/api/data/v9.2`;
    const enc = encodeURIComponent(entityName);
    const encAttr = encodeURIComponent(attrName);
    const headers = { Accept: "application/json", "OData-MaxVersion": "4.0", "OData-Version": "4.0" };
    const opts: RequestInit = { headers, credentials: "include" };

    // Try each possible metadata type in order - return the first that has options.
    const suffixes = [
      "Microsoft.Dynamics.CRM.PicklistAttributeMetadata",
      "Microsoft.Dynamics.CRM.MultiSelectPicklistAttributeMetadata",
      "Microsoft.Dynamics.CRM.StateAttributeMetadata",
      "Microsoft.Dynamics.CRM.StatusAttributeMetadata",
    ];
    for (const suffix of suffixes) {
      try {
        const res = await fetch(
          `${base}/EntityDefinitions(LogicalName='${enc}')/Attributes(LogicalName='${encAttr}')/${suffix}?$expand=OptionSet($select=Options)`,
          opts
        );
        if (!res.ok) continue;
        const data = await res.json();
        const options: any[] = data?.OptionSet?.Options;
        if (!Array.isArray(options) || !options.length) continue;
        return options
          .filter((o: any) => o.Value !== null && o.Value !== undefined)
          .map((o: any) => ({
            v: o.Value as number,
            l: (o.Label?.UserLocalizedLabel?.Label || o.Label?.LocalizedLabels?.[0]?.Label || String(o.Value)) as string,
          }));
      } catch { /* try next */ }
    }
    return [];
  } catch {
    return [];
  }
}

// ── Lookup record search ──────────────────────────────────────────────────────
// Searches records of targetEntity whose primary name contains searchTerm.
const GUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function fetchLookupRecords({ entityName, searchTerm, searchField }: { entityName: string; searchTerm: string; searchField?: string }): Promise<{ id: string; name: string; sub?: string; url?: string }[]> {
  try {
    const win = window as any;
    const Xrm = win.Xrm || win.parent?.Xrm || win.top?.Xrm;
    if (!Xrm) return [];

    const clientUrl: string = Xrm.Utility.getGlobalContext().getClientUrl();
    const base = `${clientUrl}/api/data/v9.2`;
    const enc = encodeURIComponent(entityName);

    const metaRes = await fetch(
      `${base}/EntityDefinitions(LogicalName='${enc}')?$select=PrimaryIdAttribute,PrimaryNameAttribute`,
      { headers: { Accept: "application/json" }, credentials: "include" }
    );
    if (!metaRes.ok) return [];
    const meta = await metaRes.json();
    const primaryId: string   = meta.PrimaryIdAttribute   || "";
    const primaryName: string = meta.PrimaryNameAttribute || "";
    if (!primaryId || !primaryName) return [];

    const safeQ  = searchTerm.replace(/'/g, "''");
    const isGuid = GUID_RE.test(searchTerm.trim());
    const field  = searchField || primaryName;
    const byOtherField = !!searchField && searchField !== primaryName;

    let filter: string;
    if (!safeQ) {
      filter = `?$top=10&$orderby=${primaryName}`;
    } else if (isGuid) {
      const cleanGuid = searchTerm.trim().toLowerCase().replace(/[{}]/g, "");
      filter = `?$filter=${primaryId} eq ${cleanGuid}&$top=1&$select=${primaryId},${primaryName}`;
    } else {
      const extra = byOtherField ? `,${field}` : "";
      filter = `?$filter=contains(${field},'${safeQ}')&$top=15&$orderby=${primaryName}&$select=${primaryId},${primaryName}${extra}`;
    }

    const res: any = await Xrm.WebApi.retrieveMultipleRecords(entityName, filter);
    return (res.entities || []).map((r: any) => {
      const id = String(r[primaryId] || "").replace(/[{}]/g, "");
      return {
        id,
        name: String(r[primaryName] || r[primaryId] || "?"),
        sub:  byOtherField && r[field] != null ? String(r[field]) : undefined,
        url:  id ? `${clientUrl}/main.aspx?etn=${encodeURIComponent(entityName)}&pagetype=entityrecord&id=${id}` : undefined,
      };
    });
  } catch {
    return [];
  }
}
