
interface RunValues {
  logicalName?: string;
  fieldLogicalName?: string;
}

export async function run({ logicalName, fieldLogicalName }: RunValues = {}): Promise<any> {
  try {
    if (!logicalName) throw new Error("Table logical name is required.");
    if (!fieldLogicalName) throw new Error("Field logical name is required.");

    const win = window as any;
    const XrmContext = win.Xrm || win.parent?.Xrm || win.top?.Xrm;
    if (!XrmContext) throw new Error("Xrm context not found. Please open a Dynamics 365 CE page.");

    const globalCtx = XrmContext.Utility.getGlobalContext();
    const client: string = globalCtx.getClientUrl();
    const envId: string = globalCtx.organizationSettings?.bapEnvironmentId || "";
    const API = `${client}/api/data/v9.2`;

    // Direct fetch - metadata & OData endpoints
    async function get(path: string): Promise<any> {
      const res = await fetch(`${API}/${path.replace(/^\//, "")}`, {
        headers: { Accept: "application/json", "OData-MaxVersion": "4.0", "OData-Version": "4.0" },
        credentials: "same-origin",
      });
      const txt = await res.text().catch(() => "");
      let data: any = {};
      try { data = txt ? JSON.parse(txt) : {}; } catch {}
      if (!res.ok) throw new Error(data?.error?.message || `${res.status} ${res.statusText}`);
      return data;
    }

    // WebApi paged fetch - for entity records (proven reliable for systemform, workflow etc.)
    const fetchPaged = async (entity: string, query: string): Promise<any[]> => {
      const all: any[] = [];
      let next: string | null = query;
      do {
        const r: any = await XrmContext.WebApi.retrieveMultipleRecords(entity, next);
        all.push(...(r.entities || []));
        next = r.nextLink || null;
      } while (next);
      return all;
    };

    const toJSON = (v: any): any => {
      try { return typeof v === "string" ? JSON.parse(v) : v || {}; } catch { return {}; }
    };

    const stripBraces = (g: any) => String(g || "").replace(/[{}]/g, "");
    const link = (href: string, text: string) => `<a href="${href}" target="_blank" class="link-cell">${text}</a>`;
    const fieldLower = fieldLogicalName.toLowerCase();

    const urlForm = (id: string, otc: number) =>
      `${client}/main.aspx?etc=${otc}&extraqs=formtype%3dmain%26formId=${id}&pagetype=formeditor`;
    const urlView = (id: string) =>
      `${client}/main.aspx?appid=&pagetype=entitylist&fetchXml=&savedQueryId=${id}`;
    const urlWorkflow = (id: string) =>
      `${client}/sfa/workflow/edit.aspx?id=${id}`;
    const urlFlow = (id: string) =>
      envId ? `https://make.powerautomate.com/environments/${envId}/flows/${id}/details` : urlWorkflow(id);
    const urlChart = (id: string) =>
      `${client}/main.aspx?etn=savedqueryvisualization&pagetype=entityrecord&id=${id}`;
    const urlPluginStep = (id: string) =>
      `${client}/main.aspx?etn=sdkmessageprocessingstep&pagetype=entityrecord&id=${id}`;

    const formTypeName: Record<number, string> = {
      2: "Main", 6: "Quick View", 7: "Quick Create", 8: "Mobile", 11: "Card", 12: "Main (IE)",
    };

    // ── 1) Resolve attribute MetadataId ──────────────────────────────────────
    const attrRes = await get(
      `EntityDefinitions(LogicalName='${logicalName}')/Attributes` +
      `?$filter=LogicalName eq '${fieldLogicalName}'&$select=MetadataId,LogicalName,DisplayName`
    );
    const attr = attrRes.value?.[0];
    if (!attr) throw new Error(`Field '${fieldLogicalName}' not found on table '${logicalName}'.`);
    const attrId = stripBraces(attr.MetadataId);
    const fieldDisplay: string = attr.DisplayName?.UserLocalizedLabel?.Label || fieldLogicalName;

    // ── 2) Get table ObjectTypeCode ───────────────────────────────────────────
    const entityMeta = await get(
      `EntityDefinitions(LogicalName='${logicalName}')?$select=ObjectTypeCode`
    );
    const otc: number = entityMeta.ObjectTypeCode ?? 0;

    // ── 3) Retrieve dependency API results ────────────────────────────────────
    const depRes = await get(
      `RetrieveDependenciesForDelete(ComponentType=@ct,ObjectId=@oid)?@ct=2&@oid=${attrId}`
    );
    const deps: any[] = depRes.EntityCollection?.Entities || depRes.value || [];

    const grouped = new Map<number, Set<string>>();
    for (const d of deps) {
      const ct: number = d.DependentComponentType ?? d.dependentcomponenttype ?? -1;
      const oid: string = stripBraces(d.DependentComponentObjectId ?? d.dependentcomponentobjectid ?? "").toLowerCase();
      if (!oid) continue;
      if (!grouped.has(ct)) grouped.set(ct, new Set());
      grouped.get(ct)!.add(oid);
    }

    const baseGrid = {
      allowHtml: true,
      showFooter: false,
      showRenderTime: false,
      enableSearch: true,
      enableFilters: false,
      enableSorting: true,
      enableResizing: true,
      collapsed: false,
    };

    const tables: any[] = [];

    // ── 4) Forms - fetch all for this entity via FetchXML, scan formxml ───────
    // Same approach as inspectProcessesAndHandlers - formid is the PK, not systemformid
    const fxForms = `<fetch><entity name='systemform'><attribute name='formid'/><attribute name='name'/><attribute name='type'/><attribute name='formxml'/><filter><condition attribute='objecttypecode' operator='eq' value='${otc}'/></filter></entity></fetch>`;
    const allForms = await fetchPaged("systemform", `?fetchXml=${encodeURIComponent(fxForms)}&$top=5000`);

    const formRows: any[] = allForms
      .filter((f: any) => {
        if (!f.formxml || !f.name) return false;
        // Check formxml contains field as a datafieldname or attribute reference
        const xml: string = f.formxml.toLowerCase();
        return xml.includes(`datafieldname="${fieldLower}"`) ||
               xml.includes(`datafieldname='${fieldLower}'`) ||
               xml.includes(`attribute="${fieldLower}"`) ||
               xml.includes(`name="${fieldLower}"`);
      })
      .map((f: any) => ({
        "Form Name": link(urlForm(stripBraces(f.formid), otc), f.name),
        "Form Type": formTypeName[f.type] || String(f.type ?? ""),
      }));

    formRows.sort((a, b) => a["Form Name"].localeCompare(b["Form Name"]));
    if (formRows.length) {
      tables.push({
        datasetName: `📋 Forms (${formRows.length})`,
        gridOptions: { ...baseGrid, columnOrder: ["Form Name", "Form Type"] },
        rows: formRows,
      });
    }

    // ── 5) Views (24) - from dependency API ──────────────────────────────────
    if (grouped.has(24)) {
      const ids = [...grouped.get(24)!];
      const queryTypeLabel: Record<number, string> = {
        0: "Public View", 1: "Advanced Find", 2: "Associated", 4: "Quick Find",
        64: "Outlook Filters", 128: "Address Book Filters", 256: "Print Filters", 512: "Offline Filters",
      };
      const rows: any[] = [];
      await Promise.all(ids.map(async (id) => {
        try {
          const r = await get(`savedqueries(${id})?$select=name,querytype`);
          if (!r?.name) return;
          rows.push({
            "View Name": link(urlView(id), r.name),
            "Type": queryTypeLabel[r.querytype] || String(r.querytype ?? ""),
          });
        } catch { /* skip */ }
      }));
      rows.sort((a, b) => a["View Name"].localeCompare(b["View Name"]));
      if (rows.length) {
        tables.push({
          datasetName: `👁️ Views (${rows.length})`,
          gridOptions: { ...baseGrid, columnOrder: ["View Name", "Type"] },
          rows,
        });
      }
    }

    // ── 6) Workflows & Business Rules (29, category != 5) ────────────────────
    if (grouped.has(29)) {
      const ids = [...grouped.get(29)!];
      const catLabel: Record<number, string> = {
        0: "Workflow", 1: "Dialog", 2: "Business Rule", 3: "Action", 4: "BPF",
      };
      const rows: any[] = [];
      await Promise.all(ids.map(async (id) => {
        try {
          const r = await get(`workflows(${id})?$select=name,category,statecode`);
          if (r.category === 5) return;
          rows.push({
            "Name": link(urlWorkflow(id), r.name || "(unknown)"),
            "Type": catLabel[r.category] || String(r.category ?? ""),
            "State": r.statecode === 1 ? "Active" : "Draft",
          });
        } catch { /* skip */ }
      }));
      rows.sort((a, b) => a["Name"].localeCompare(b["Name"]));
      if (rows.length) {
        tables.push({
          datasetName: `⚙️ Workflows & Business Rules (${rows.length})`,
          gridOptions: { ...baseGrid, columnOrder: ["Name", "Type", "State"] },
          rows,
        });
      }
    }

    // ── 7) Charts (66) ────────────────────────────────────────────────────────
    if (grouped.has(66)) {
      const ids = [...grouped.get(66)!];
      const rows: any[] = [];
      await Promise.all(ids.map(async (id) => {
        try {
          const r = await get(`savedqueryvisualizations(${id})?$select=name`);
          if (!r?.name) return;
          rows.push({ "Chart Name": link(urlChart(id), r.name) });
        } catch { /* skip */ }
      }));
      rows.sort((a, b) => a["Chart Name"].localeCompare(b["Chart Name"]));
      if (rows.length) {
        tables.push({
          datasetName: `📊 Charts (${rows.length})`,
          gridOptions: { ...baseGrid, columnOrder: ["Chart Name"] },
          rows,
        });
      }
    }

    // ── 8) Cloud Flows - same fetch pattern as inspectProcessesAndHandlers ─────
    const allFlows = await fetchPaged(
      "workflow",
      `?$select=workflowid,name,statecode,clientdata&$filter=category eq 5&$orderby=modifiedon desc&$top=5000`
    );

    // getParam: checks dot-notation, slash-notation, and direct key
    const getParam = (p: any, ...names: string[]): string => {
      for (const name of names) {
        const v = p?.[name] ?? p?.[name.replace(/\./g, "/")] ?? p?.[name.split(".").pop()!];
        if (v != null && String(v).trim() !== "") return String(v);
      }
      return "";
    };

    const msgMap: Record<string, string> = {
      "1": "Added", "2": "Removed", "3": "Modified", "4": "Added or Modified",
      "1,3": "Added or Modified", "3,1": "Added or Modified",
      create: "Added", update: "Modified", delete: "Removed",
    };
    const scopeMap: Record<string, string> = {
      "1": "User", "2": "Business Unit", "3": "Parent+Child BU", "4": "Organization",
      user: "User", businessunit: "Business Unit", organization: "Organization",
    };

    const flowVizIcon = `<svg width="13" height="13" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg" style="vertical-align:-2px"><circle cx="2" cy="6.5" r="1.6" fill="currentColor"/><circle cx="6.5" cy="2" r="1.6" fill="currentColor"/><circle cx="6.5" cy="11" r="1.6" fill="currentColor"/><circle cx="11" cy="6.5" r="1.6" fill="currentColor"/><line x1="3.55" y1="5.8" x2="5.4" y2="3.1" stroke="currentColor" stroke-width="1.1"/><line x1="3.55" y1="7.2" x2="5.4" y2="9.9" stroke="currentColor" stroke-width="1.1"/><line x1="7.6" y1="3.1" x2="9.45" y2="5.8" stroke="currentColor" stroke-width="1.1"/><line x1="7.6" y1="9.9" x2="9.45" y2="7.2" stroke="currentColor" stroke-width="1.1"/></svg>`;

    const seenFlows = new Set<string>();
    const cloudFlowRows: any[] = [];
    const flowDataMap: Record<string, any> = {};

    for (const w of allFlows) {
      // Deduplicate by name (same as inspectProcessesAndHandlers)
      const nameKey = (w.name || "").toLowerCase();
      if (seenFlows.has(nameKey)) continue;
      seenFlows.add(nameKey);

      const cd = toJSON(w.clientdata);
      const def = toJSON(cd.definition || cd.properties?.definition || cd.Definition);

      const triggers = def?.triggers || def?.properties?.definition?.triggers || {};
      const actions = def?.actions || def?.properties?.definition?.actions || {};

      // Must have a Dataverse trigger for THIS specific table
      const logicalLower = logicalName.toLowerCase();
      let tableMatchedTrigger = false;
      const usedIn: string[] = [];
      let changeType = "";
      let scope = "";

      // --- Check triggers - must be for this table ---
      for (const t of Object.values(triggers) as any[]) {
        const inputs = (t as any)?.inputs || {};
        const params = inputs?.parameters || {};
        const host = inputs?.host || (t as any)?.host || {};
        const apiId = String(host?.apiId || "").toLowerCase();
        const connName = String(host?.connectionName || "").toLowerCase();
        const opId = String((t as any)?.operationId || inputs?.operationId || host?.operationId || "").toLowerCase();
        const paramsStr = JSON.stringify(params).toLowerCase();

        const isDataverse =
          apiId.includes("commondataserviceforapps") ||
          connName.includes("commondataserviceforapps") ||
          opId.includes("subscribewebhooktrigger") ||
          paramsStr.includes("subscriptionrequest/entityname") ||
          paramsStr.includes("subscriptionrequest.entityname") ||
          paramsStr.includes('"entityname"');
        if (!isDataverse) continue;

        // Confirm trigger is for THIS table
        const trigTable = String(
          getParam(params, "subscriptionRequest.entityname", "subscriptionRequest.tablename", "entityName", "tableName")
        ).toLowerCase();
        if (trigTable && trigTable !== logicalLower) continue;

        tableMatchedTrigger = true;

        // Check filteringattributes / selectColumns for this field
        const filteringRaw = getParam(params,
          "subscriptionRequest.filteringattributes",
          "subscriptionRequest.selectcolumns",
          "filteringattributes", "filteringAttributes", "selectColumns",
        );
        const filterCols = filteringRaw.split(",").map((x: string) => x.trim().toLowerCase()).filter(Boolean);
        if (filterCols.includes(fieldLower)) {
          usedIn.push("Trigger (filter)");
          const rawMsg = getParam(params,
            "subscriptionRequest.message", "subscriptionRequest.event",
            "subscriptionRequest.sdkmessage", "changeType", "message",
          );
          changeType = msgMap[rawMsg.toLowerCase()] || rawMsg;
          const rawScope = getParam(params, "subscriptionRequest.scope", "scope");
          scope = scopeMap[rawScope.toLowerCase()] || rawScope;
        } else {
          // Trigger is for the table but field not in filter - check trigger expressions
          const trigStr = JSON.stringify(t).toLowerCase();
          if (trigStr.includes(fieldLower)) usedIn.push("Trigger");
        }
      }

      // Must be triggered on this table
      if (!tableMatchedTrigger) continue;

      // --- Check actions for this field ---
      const actStr = JSON.stringify(actions).toLowerCase();
      if (actStr.includes(fieldLower)) usedIn.push("Action");

      if (!usedIn.length) continue;

      const fid = stripBraces(w.workflowid);
      flowDataMap[fid] = { name: w.name, __paUrl: urlFlow(fid), ...toJSON(w.clientdata) };
      cloudFlowRows.push({
        "Flow Name": `<span class="flow-viz-icon" data-fid="${fid}" title="Open flow visualizer"><span class="fvi-badge">${flowVizIcon}</span>${w.name || "(unknown)"}</span>`,
        "State": w.statecode === 1 ? "Active" : "Draft",
        "Used In": usedIn.join(", "),
        "Change Type": changeType,
        "Scope": scope,
      });
    }

    cloudFlowRows.sort((a, b) => a["Flow Name"].localeCompare(b["Flow Name"]));
    if (cloudFlowRows.length) {
      tables.push({
        datasetName: `⚡ Cloud Flows (${cloudFlowRows.length})`,
        gridOptions: { ...baseGrid, columnOrder: ["Flow Name", "State", "Used In", "Change Type", "Scope"] },
        rows: cloudFlowRows,
      });
    }

    // ── 9) Plugin Steps - dependency API + filteringattributes scan (scoped to entity OTC) ─
    const depStepIds: Set<string> = grouped.get(47) || new Set();

    // FetchXML joins sdkmessagefilter to scope by entity OTC - avoids cross-entity false matches
    const fxSteps = encodeURIComponent(
      `<fetch><entity name='sdkmessageprocessingstep'>` +
      `<attribute name='sdkmessageprocessingstepid'/><attribute name='name'/>` +
      `<attribute name='filteringattributes'/><attribute name='stage'/>` +
      `<attribute name='mode'/><attribute name='statuscode'/>` +
      `<filter><condition attribute='filteringattributes' operator='like' value='%${fieldLogicalName}%'/></filter>` +
      `<link-entity name='sdkmessagefilter' from='sdkmessagefilterid' to='sdkmessagefilterid'>` +
      `<filter type='or'>` +
      `<condition attribute='primaryobjecttypecode' operator='eq' value='${otc}'/>` +
      `<condition attribute='secondaryobjecttypecode' operator='eq' value='${otc}'/>` +
      `</filter></link-entity>` +
      `</entity></fetch>`
    );
    const filteringStepsRaw = await fetchPaged("sdkmessageprocessingstep", `?fetchXml=${fxSteps}`).catch(() => []);
    const filteringSteps = filteringStepsRaw.filter((s: any) =>
      (s.filteringattributes || "").split(",").map((x: string) => x.trim().toLowerCase()).includes(fieldLower)
    );
    const filteringIds = new Set<string>(filteringSteps.map((s: any) => stripBraces(s.sdkmessageprocessingstepid).toLowerCase()));

    const allStepIds = new Set<string>([...depStepIds, ...filteringIds]);
    if (allStepIds.size) {
      const stageLabel: Record<number, string> = {
        10: "PreValidation", 15: "PreOperation (Legacy)",
        20: "PreOperation", 30: "PostOperation", 40: "PostOperation", 45: "PostOperation",
      };
      const modeLabel: Record<number, string> = { 0: "Sync", 1: "Async" };
      const rows: any[] = [];
      await Promise.all([...allStepIds].map(async (id) => {
        try {
          const r = await get(`sdkmessageprocessingsteps(${id})?$select=name,stage,mode,statuscode,filteringattributes`);
          rows.push({
            "Step Name": link(urlPluginStep(id), r.name || "(unknown)"),
            "Stage": stageLabel[r.stage] || String(r.stage ?? ""),
            "Mode": modeLabel[r.mode] || String(r.mode ?? ""),
            "Status": r.statuscode === 1 ? "Enabled" : "Disabled",
            "In Filtering": filteringIds.has(id) ? "Yes" : "",
          });
        } catch { /* skip */ }
      }));
      rows.sort((a, b) => a["Step Name"].localeCompare(b["Step Name"]));
      if (rows.length) {
        tables.push({
          datasetName: `🔌 Plugin Steps (${rows.length})`,
          gridOptions: { ...baseGrid, columnOrder: ["Step Name", "Stage", "Mode", "Status", "In Filtering"] },
          rows,
        });
      }
    }

    if (!tables.length) {
      return {
        __type: "interactiveTables",
        tables: [{
          datasetName: `🔗 Dependencies for "${fieldDisplay}" (${fieldLogicalName}) - none found`,
          gridOptions: { allowHtml: true, enableSearch: false, enableFilters: false, enableSorting: false, showFooter: false, collapsed: false, columnOrder: ["Info"] },
          rows: [{ Info: "No dependencies found. This field can be safely removed." }],
        }],
      };
    }

    const totalDeps = tables.reduce((s, t) => s + t.rows.length, 0);

    return {
      __type: "interactiveTables",
      __flowDataMap: flowDataMap,
      tables: [
        {
          datasetName: `🔗 Dependencies for "${fieldDisplay}" (${fieldLogicalName}) on ${logicalName} - ${totalDeps} total`,
          gridOptions: { allowHtml: true, showFooter: false, enableSearch: false, enableFilters: false, enableSorting: false, collapsed: false, columnOrder: ["Category", "Count"] },
          rows: tables.map((t) => ({ Category: t.datasetName.replace(/\s*\(\d+\)$/, ""), Count: t.rows.length })),
        },
        ...tables,
      ],
    };
  } catch (err: any) {
    return `<div class="error-box">❌ Error: ${err?.message || err}</div>`;
  }
}
