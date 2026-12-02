
interface FlowRun {
    _workflow_value?: string;
    "_workflow_value@OData.Community.Display.V1.FormattedValue"?: string;
    "_ownerid_value@OData.Community.Display.V1.FormattedValue"?: string;
    status?: string;
    starttime?: string;
    endtime?: string;
    errormessage?: string;
    duration?: string;
    triggertype?: string;
}

interface RetrieveResult {
    entities: FlowRun[];
    "@odata.nextLink"?: string;
}

interface GroupedFlow {
    workflowId: string;
    flowName: string;
    runs: FlowRun[];
}

interface FlowRow {
    "Flow Name": string;
    "Total Runs": number;
    Succeeded: number;
    Failed: number;
    "Last Run Status": string;
    "Last Run Start": string;
    "Last Run End": string;
    "Last Failed Time": string;
    "Last Failed Owner": string;
    "Last Error": string;
    "__sort_Last Run Start"?: string;
    "__sort_Last Run End"?: string;
    "__sort_Last Failed Time"?: string;
}

interface GridOptions {
    allowHtml: boolean;
    showRenderTime: boolean;
    enableSearch: boolean;
    enableFilters: boolean;
    enableSorting: boolean;
    enableResizing: boolean;
    collapsed: boolean;
    columnOrder: string[];
}

interface TableResult {
    datasetName: string;
    gridOptions: GridOptions;
    rows: Omit<FlowRow, "__lastFailedIso">[];
    note?: string;
}

interface InteractiveTables {
    __type: "interactiveTables";
    __flowDataMap?: Record<string, any>;
    meta: { retrievedMs: number };
    tables: TableResult[];
}

const COLUMN_ORDER: string[] = [
    "Flow Name",
    "Total Runs",
    "Succeeded",
    "Failed",
    "Last Run Status",
    "Last Run Start",
    "Last Run End",
    "Last Failed Time",
    "Last Failed Owner",
    "Last Error",
];

const GRID_OPTIONS: GridOptions = {
    allowHtml: true,
    showRenderTime: true,
    enableSearch: true,
    enableFilters: true,
    enableSorting: true,
    enableResizing: true,
    collapsed: false,
    columnOrder: COLUMN_ORDER,
};

export async function run(): Promise<InteractiveTables | string> {
    try {
        const win = window as any;
        const XrmCtx = win.Xrm || win.parent?.Xrm || win.top?.Xrm;
        if (!XrmCtx) throw new Error("Xrm not available. Please run on a Dynamics 365 CE page.");

        const globalCtx = XrmCtx.Utility.getGlobalContext();
        const clientUrl: string = globalCtx.getClientUrl?.();
        if (!clientUrl) throw new Error("clientUrl not found.");

        const envId: string = globalCtx.organizationSettings?.bapEnvironmentId || "";

        const stripBraces = (g: unknown): string => String(g ?? "").replace(/[{}]/g, "");

        const link = (href: string, text: string): string =>
            href ? `<a href="${href}" target="_blank" class="link-cell">${text || ""}</a>` : (text || "");

        const toLocal = (dt: string | undefined): string =>
            dt ? new Date(dt).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" }) : "-";
        const toIsoOrEmpty = (dt: string | undefined): string => (dt ? new Date(dt).toISOString() : "");

        const flowVizIcon = `<svg width="13" height="13" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg" style="vertical-align:-2px"><circle cx="2" cy="6.5" r="1.6" fill="currentColor"/><circle cx="6.5" cy="2" r="1.6" fill="currentColor"/><circle cx="6.5" cy="11" r="1.6" fill="currentColor"/><circle cx="11" cy="6.5" r="1.6" fill="currentColor"/><line x1="3.55" y1="5.8" x2="5.4" y2="3.1" stroke="currentColor" stroke-width="1.1"/><line x1="3.55" y1="7.2" x2="5.4" y2="9.9" stroke="currentColor" stroke-width="1.1"/><line x1="7.6" y1="3.1" x2="9.45" y2="5.8" stroke="currentColor" stroke-width="1.1"/><line x1="7.6" y1="9.9" x2="9.45" y2="7.2" stroke="currentColor" stroke-width="1.1"/></svg>`;

        const toJSON = (v: any): any => { try { return typeof v === "string" ? JSON.parse(v) : v || {}; } catch { return {}; } };

        const urlFlowDetails = (workflowId: string): string => {
            const id = stripBraces(workflowId);
            if (!id) return "";
            if (envId) return `https://make.powerautomate.com/environments/${stripBraces(envId)}/flows/${id}/details`;
            return `${clientUrl}/main.aspx?etn=workflow&pagetype=entityrecord&id=${id}`;
        };

        async function fetchWorkflowClientData(workflowId: string): Promise<any> {
            try {
                const id = stripBraces(workflowId);
                const res = await fetch(
                    `${clientUrl}/api/data/v9.2/workflows(${id})?$select=workflowid,name,clientdata,statecode`,
                    { headers: { Accept: "application/json", "OData-MaxVersion": "4.0", "OData-Version": "4.0" }, credentials: "same-origin" }
                );
                if (!res.ok) return null;
                return await res.json();
            } catch { return null; }
        }

        async function getFlowRuns(limit = 2000): Promise<FlowRun[]> {
            const results: FlowRun[] = [];
            const query =
                `?$select=duration,endtime,errormessage,_ownerid_value,starttime,status,triggertype,_workflow_value` +
                `&$orderby=starttime desc&$top=${Math.min(limit, 5000)}`;

            let res: RetrieveResult = await XrmCtx.WebApi.retrieveMultipleRecords("flowrun", query);
            results.push(...(res.entities || []));

            while (res["@odata.nextLink"] && results.length < limit) {
                const nextQuery = res["@odata.nextLink"].split("?")[1];
                res = await XrmCtx.WebApi.retrieveMultipleRecords("flowrun", nextQuery);
                results.push(...(res.entities || []));
            }

            return results.slice(0, limit);
        }

        const t0 = performance.now();
        const runs = await getFlowRuns(2000);
        const fetchMs = performance.now() - t0;

        if (!runs.length) {
            return {
                __type: "interactiveTables",
                meta: { retrievedMs: Math.round(fetchMs) },
                tables: [{
                    datasetName: "⚡ Flow Health Check (0)",
                    gridOptions: GRID_OPTIONS,
                    rows: [],
                    note: "No flow run history found. To enable it, go to <strong>Settings &gt; Features</strong> and turn on <strong>Cloud flow run history in Dataverse</strong>.",
                }],
            };
        }

        const grouped = new Map<string, GroupedFlow>();
        for (const r of runs) {
            const workflowId = r._workflow_value || "";
            const flowName = r["_workflow_value@OData.Community.Display.V1.FormattedValue"] || "Unknown Flow";
            const key = workflowId || flowName;
            if (!grouped.has(key)) grouped.set(key, { workflowId, flowName, runs: [] });
            grouped.get(key)!.runs.push(r);
        }

        // Fetch clientdata for flow visualizer (concurrency = 5)
        const uniqueIds = [...grouped.values()].map((g) => g.workflowId).filter(Boolean);
        const flowDataMap: Record<string, any> = {};
        const CONCURRENCY = 5;
        for (let i = 0; i < uniqueIds.length; i += CONCURRENCY) {
            const batch = uniqueIds.slice(i, i + CONCURRENCY);
            const results = await Promise.all(batch.map((id) => fetchWorkflowClientData(id)));
            results.forEach((data, idx) => {
                if (!data) return;
                const id = stripBraces(batch[idx]);
                flowDataMap[id] = { name: data.name, __paUrl: urlFlowDetails(id), ...toJSON(data.clientdata) };
            });
        }

        const rows: FlowRow[] = [];
        for (const { workflowId, flowName, runs: list } of grouped.values()) {
            const total = list.length;
            const succeeded = list.filter((x) => String(x.status || "").toLowerCase() === "succeeded").length;
            const failedRuns = list.filter((x) => String(x.status || "").toLowerCase() === "failed");
            const failed = failedRuns.length;
            const lastRun = list[0];
            const lastFailed = failedRuns[0] || null;

            rows.push({
                "Flow Name": workflowId
                    ? `<span class="flow-viz-icon" data-fid="${stripBraces(workflowId)}" title="Open flow visualizer"><span class="fvi-badge">${flowVizIcon}</span>${flowName}</span>`
                    : flowName,
                "Total Runs": total,
                Succeeded: succeeded,
                Failed: failed,
                "Last Run Status": lastRun?.status ?? "-",
                "Last Run Start": toLocal(lastRun?.starttime),
                "Last Run End": toLocal(lastRun?.endtime),
                "Last Failed Time": toLocal(lastFailed?.starttime),
                "Last Failed Owner": lastFailed?.["_ownerid_value@OData.Community.Display.V1.FormattedValue"] ?? "",
                "Last Error": (lastFailed?.errormessage || "").slice(0, 200),
                "__sort_Last Run Start": toIsoOrEmpty(lastRun?.starttime),
                "__sort_Last Run End": toIsoOrEmpty(lastRun?.endtime),
                "__sort_Last Failed Time": toIsoOrEmpty(lastFailed?.starttime),
            });
        }

        rows.sort((a, b) => {
            const at = Date.parse(a["__sort_Last Failed Time"] || "") || 0;
            const bt = Date.parse(b["__sort_Last Failed Time"] || "") || 0;
            if (bt !== at) return bt - at;
            const bf = Number(b.Failed || 0) - Number(a.Failed || 0);
            if (bf !== 0) return bf;
            return Number(b["Total Runs"] || 0) - Number(a["Total Runs"] || 0);
        });


        return {
            __type: "interactiveTables",
            __flowDataMap: flowDataMap,
            meta: { retrievedMs: Math.round(fetchMs) },
            tables: [{ datasetName: `⚡ Flow Health Check (${rows.length})`, gridOptions: GRID_OPTIONS, rows }],
        };
    } catch (err: any) {
        return `<div class="error-box">❌ Error: ${err?.message || err}</div>`;
    }
}
