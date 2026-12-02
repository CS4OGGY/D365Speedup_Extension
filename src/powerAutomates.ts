
interface RunValues {
  solutionName?: string;
}

export async function run({ solutionName }: RunValues = {}): Promise<any> {
  try {
    if (!solutionName) throw new Error("Solution name is required.");

    const win = window as any;
    const XrmContext = win.Xrm || win.parent?.Xrm || win.top?.Xrm;
    if (!XrmContext) throw new Error("Xrm context not found. Please open a Dynamics 365 CE page.");

    const globalCtx = XrmContext.Utility.getGlobalContext();
    const client: string = globalCtx.getClientUrl();
    const envId: string = globalCtx.organizationSettings.bapEnvironmentId;

    // ---------- Helpers ----------
    const stripBraces = (g: any): string => String(g || "").replace(/[{}]/g, "");
    const fmtLocal = (d: any): string => {
      if (!d) return "";
      const dt = new Date(d);
      return isNaN(dt.getTime()) ? "" : dt.toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" });
    };
    const wfState = (v: any): string => (v === 1 ? "Activated" : v === 0 ? "Draft" : String(v));
    const clean = (v: any): string => (v == null ? "" : String(v).trim());

    const toJSON = (v: any): any => {
      try { return typeof v === "string" ? JSON.parse(v) : v || {}; } catch { return {}; }
    };

    const normalizeCsv = (v: any): string => {
      if (!v) return "";
      if (Array.isArray(v)) return v.map((x: any) => clean(x)).filter(Boolean).join(", ");
      return String(v).split(",").map((x: string) => x.trim()).filter(Boolean).join(", ");
    };

    const getByPath = (obj: any, path: string): any => {
      if (!obj) return undefined;
      let cur = obj;
      for (const p of path.split(".")) {
        if (cur == null || typeof cur !== "object" || !(p in cur)) return undefined;
        cur = cur[p];
      }
      return cur;
    };

    const getParam = (params: any, ...names: string[]): any => {
      for (const name of names) {
        const direct = params?.[name];
        if (clean(direct) !== "") return direct;
        const dotted = getByPath(params, name);
        if (clean(dotted) !== "") return dotted;
        const slashVal = params?.[name.replace(/\./g, "/")];
        if (clean(slashVal) !== "") return slashVal;
      }
      return "";
    };

    const pickFirst = (...vals: any[]): any => vals.find((v: any) => clean(v) !== "") || "";

    const prettifyChangeType = (v: any): string => {
      const raw = clean(v).toLowerCase();
      if (!raw) return "";
      const map: Record<string, string> = {
        "1": "Added", "2": "Removed", "3": "Modified", "4": "Added or Modified",
        "1,3": "Added or Modified", "3,1": "Added or Modified",
        "1,2,3": "Added, Modified or Removed",
        "create": "Added", "created": "Added", "add": "Added", "added": "Added",
        "update": "Modified", "updated": "Modified", "modify": "Modified", "modified": "Modified",
        "delete": "Removed", "deleted": "Removed",
      };
      const compact = raw.replace(/\s+/g, "");
      if (map[compact]) return map[compact];
      const parts = raw.split(",").map((x: string) => x.trim()).filter(Boolean);
      const hasAdd = parts.some((x: string) => ["1","4","create","created","add","added"].includes(x));
      const hasMod = parts.some((x: string) => ["3","4","update","updated","modify","modified"].includes(x));
      const hasDel = parts.some((x: string) => ["2","delete","deleted","remove","removed"].includes(x));
      if (hasAdd && hasMod && hasDel) return "Added, Modified or Removed";
      if (hasAdd && hasMod) return "Added or Modified";
      if (hasAdd && hasDel) return "Added or Removed";
      if (hasMod && hasDel) return "Modified or Removed";
      if (hasAdd) return "Added";
      if (hasMod) return "Modified";
      if (hasDel) return "Removed";
      return clean(v);
    };

    const prettifyScope = (v: any): string => {
      const raw = clean(v).toLowerCase();
      const map: Record<string, string> = {
        "1": "User", "2": "Business Unit", "3": "Parent and Child Business Units", "4": "Organization",
        "user": "User", "businessunit": "Business Unit",
        "parentchildbusinessunit": "Parent and Child Business Units", "organization": "Organization",
      };
      return map[raw] || clean(v);
    };

    const parseDataverseTrigger = (trigger: any): Record<string, string> | null => {
      const inputs = trigger?.inputs || {};
      const params = inputs?.parameters || {};
      const host = inputs?.host || trigger?.host || {};
      const apiId = clean(host?.apiId).toLowerCase();
      const connName = clean(host?.connectionName).toLowerCase();
      const opId = clean(trigger?.operationId || inputs?.operationId || host?.operationId).toLowerCase();
      const paramsText = JSON.stringify(params).toLowerCase();

      const isDataverse =
        apiId.includes("commondataserviceforapps") ||
        connName.includes("commondataserviceforapps") ||
        opId.includes("subscribewebhooktrigger") ||
        paramsText.includes("subscriptionrequest/entityname") ||
        paramsText.includes('"entityname"');

      if (!isDataverse) return null;

      const tableName = clean(pickFirst(
        getParam(params, "subscriptionRequest.entityname"),
        getParam(params, "subscriptionRequest.tablename"),
        getParam(params, "entityName"),
        getParam(params, "tableName"),
      )).toLowerCase();

      const rawChangeType = pickFirst(
        getParam(params, "subscriptionRequest.message"),
        getParam(params, "subscriptionRequest.event"),
        getParam(params, "subscriptionRequest.sdkmessage"),
        getParam(params, "changeType"),
        getParam(params, "message"),
      );

      const rawScope = pickFirst(
        getParam(params, "subscriptionRequest.scope"),
        getParam(params, "scope"),
      );

      const selectColumns = normalizeCsv(pickFirst(
        getParam(params, "subscriptionRequest.filteringattributes"),
        getParam(params, "subscriptionRequest.selectcolumns"),
        getParam(params, "filteringattributes"),
        getParam(params, "filteringAttributes"),
        getParam(params, "selectColumns"),
      ));

      const filterRows = clean(pickFirst(
        getParam(params, "subscriptionRequest.filterexpression"),
        getParam(params, "filterExpression"),
        getParam(params, "filterRows"),
      ));

      const triggerConditions = ([] as any[])
        .concat(trigger?.conditions || [])
        .concat(trigger?.runtimeConfiguration?.conditions || [])
        .concat(trigger?.metadata?.triggerConditions || [])
        .map((x: any) => (typeof x === "string" ? x : JSON.stringify(x)))
        .filter(Boolean)
        .join(" | ");

      return {
        "Table Name": tableName,
        "Change Type": prettifyChangeType(rawChangeType),
        "Scope": prettifyScope(rawScope),
        "Select Columns": selectColumns,
        "Filter Rows": filterRows,
        "Trigger Conditions": triggerConditions,
      };
    };

    const collectTables = (obj: any, out: Set<string>): void => {
      if (!obj || typeof obj !== "object") return;
      for (const [k, v] of Object.entries(obj)) {
        const kl = k.toLowerCase();
        if ((kl.includes("table") || kl.includes("entity")) && typeof v === "string" && (v as string).trim()) {
          out.add((v as string).toLowerCase());
        }
        collectTables(v, out);
      }
    };

    const principalCache = new Map<string, string>();
    const getPrincipalName = async (id: string): Promise<string> => {
      if (!id) return "";
      const key = id.toLowerCase();
      if (principalCache.has(key)) return principalCache.get(key)!;
      try {
        const u = await XrmContext.WebApi.retrieveRecord("systemuser", id, "?$select=fullname");
        principalCache.set(key, u.fullname || "");
      } catch {
        try {
          const t = await XrmContext.WebApi.retrieveRecord("team", id, "?$select=name");
          principalCache.set(key, t.name || "");
        } catch { principalCache.set(key, ""); }
      }
      return principalCache.get(key)!;
    };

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

    const urlFlow = (id: any): string =>
      envId ? `https://make.powerautomate.com/environments/${envId}/flows/${stripBraces(id)}/details` : "";

    // -------------------- 1) Resolve solution (unique name first, fall back to display name) --------------------
    const enc = (s: string) => s.replace(/'/g, "''");
    let solRes = await XrmContext.WebApi.retrieveMultipleRecords(
      "solution",
      `?$select=solutionid,friendlyname&$filter=uniquename eq '${enc(solutionName)}'&$top=1`
    );
    if (!solRes.entities?.[0]) {
      solRes = await XrmContext.WebApi.retrieveMultipleRecords(
        "solution",
        `?$select=solutionid,friendlyname&$filter=friendlyname eq '${enc(solutionName)}'&$top=1`
      );
    }
    const sol = solRes.entities?.[0];
    if (!sol) throw new Error(`Solution not found: ${solutionName}`);
    const solutionId: string = stripBraces(sol.solutionid);
    const solutionFriendlyName: string = sol.friendlyname || solutionName;

    // -------------------- 2) Get workflow component IDs in this solution (componenttype=29) --------------------
    const compRes = await fetchPaged(
      "solutioncomponent",
      `?$select=objectid&$filter=_solutionid_value eq ${solutionId} and componenttype eq 29`
    );
    const workflowIds: string[] = compRes.map((c: any) => stripBraces(c.objectid)).filter(Boolean);

    if (!workflowIds.length) {
      return `<div class="error-box">⚠️ No Power Automate flows found in solution: <b>${solutionFriendlyName}</b></div>`;
    }

    // -------------------- 3) Fetch workflow details in chunks --------------------
    const CHUNK = 8;
    const allFlows: any[] = [];
    for (let i = 0; i < workflowIds.length; i += CHUNK) {
      const chunk = workflowIds.slice(i, i + CHUNK);
      const filter = chunk.map((id: string) => `workflowid eq ${id}`).join(" or ");
      const r = await XrmContext.WebApi.retrieveMultipleRecords(
        "workflow",
        `?$select=workflowid,name,statecode,modifiedon,clientdata,category,_ownerid_value,_modifiedby_value&$filter=category eq 5 and (${filter})`
      );
      allFlows.push(...(r.entities || []));
    }

    // -------------------- 4) Parse flows --------------------
    const seenFlows = new Set<string>();
    const rawFlowRows: any[] = [];

    for (const w of allFlows) {
      const key = (w.name || "").toLowerCase();
      if (seenFlows.has(key)) continue;
      seenFlows.add(key);

      const cd = toJSON(w.clientdata);
      const def = toJSON(cd.definition || cd.properties?.definition || cd.Definition);
      const triggers = def?.triggers || def?.properties?.definition?.triggers || {};

      const allTrigInfos: any[] = [];
      for (const t of Object.values(triggers)) {
        const info = parseDataverseTrigger(t);
        if (info) allTrigInfos.push(info);
      }
      const trigInfo = allTrigInfos[0] || null;

      const tabs = new Set<string>();
      collectTables(def, tabs);

      rawFlowRows.push({ w, trigInfo, tabs });
    }

    // -------------------- 5) Resolve owner / modified-by names --------------------
    const [ownerNames, modifiedByNames] = await Promise.all([
      Promise.all(rawFlowRows.map((r: any) => getPrincipalName(r.w._ownerid_value))),
      Promise.all(rawFlowRows.map((r: any) => getPrincipalName(r.w._modifiedby_value))),
    ]);

    // -------------------- 6) Build rows --------------------
    const flowVizIcon = `<svg width="13" height="13" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg" style="vertical-align:-2px"><circle cx="2" cy="6.5" r="1.6" fill="currentColor"/><circle cx="6.5" cy="2" r="1.6" fill="currentColor"/><circle cx="6.5" cy="11" r="1.6" fill="currentColor"/><circle cx="11" cy="6.5" r="1.6" fill="currentColor"/><line x1="3.55" y1="5.8" x2="5.4" y2="3.1" stroke="currentColor" stroke-width="1.1"/><line x1="3.55" y1="7.2" x2="5.4" y2="9.9" stroke="currentColor" stroke-width="1.1"/><line x1="7.6" y1="3.1" x2="9.45" y2="5.8" stroke="currentColor" stroke-width="1.1"/><line x1="7.6" y1="9.9" x2="9.45" y2="7.2" stroke="currentColor" stroke-width="1.1"/></svg>`;

    const flowRows: any[] = rawFlowRows.map((r: any, i: number) => ({
      Name: `<span class="flow-viz-icon" data-fid="${r.w.workflowid}" title="Open flow visualizer"><span class="fvi-badge">${flowVizIcon}</span>${r.w.name || ""}</span>`,
      State: wfState(r.w.statecode),
      "Change Type": r.trigInfo?.["Change Type"] || "",
      "Table Name": r.trigInfo?.["Table Name"] || "",
      "Scope": r.trigInfo?.["Scope"] || "",
      "Select Columns": r.trigInfo?.["Select Columns"] || "",
      "Filter Rows": r.trigInfo?.["Filter Rows"] || "",
      "Trigger Conditions": r.trigInfo?.["Trigger Conditions"] || "",
      "Tables Referenced": [...r.tabs].join(", "),
      Owner: ownerNames[i] || "",
      "Modified By": modifiedByNames[i] || "",
      "Modified On": fmtLocal(r.w.modifiedon),
      "__sort_Modified On": r.w.modifiedon || "",
    }));

    const flowDataMap: Record<string, any> = {};
    rawFlowRows.forEach((r: any) => {
      flowDataMap[r.w.workflowid] = { name: r.w.name, __paUrl: urlFlow(r.w.workflowid), ...toJSON(r.w.clientdata) };
    });

    return {
      __type: "interactiveTables",
      __flowDataMap: flowDataMap,
      tables: [
        {
          datasetName: `⚡ Power Automates in "${solutionFriendlyName}" (${flowRows.length})`,
          gridOptions: {
            allowHtml: true,
            showRenderTime: true,
            enableSearch: true,
            collapsed: false,
            enableFilters: true,
            enableSorting: true,
            enableResizing: true,
            columnOrder: ["Name", "State", "Change Type", "Table Name", "Scope", "Select Columns", "Filter Rows", "Trigger Conditions", "Tables Referenced", "Owner", "Modified By", "Modified On"],
          },
          rows: flowRows,
        },
      ],
    };
  } catch (err: any) {
    return `<div class="error-box">❌ Error: ${err.message}</div>`;
  }
}
