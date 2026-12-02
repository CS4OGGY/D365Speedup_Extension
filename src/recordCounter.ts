
interface RunValues {
  solutionName?: string;
}

export async function run({ solutionName }: RunValues = {}): Promise<any> {
  try {
    if (!solutionName) throw new Error("Solution name is required.");

    const win = window as any;
    const XrmContext = win.Xrm || win.parent?.Xrm || win.top?.Xrm;
    if (!XrmContext) throw new Error("Xrm context not found. Please open a Dynamics 365 CE page.");

    const client: string = XrmContext.Utility.getGlobalContext().getClientUrl();
    const API = `${client}/api/data/v9.2`;

    async function get(path: string): Promise<any> {
      const res = await fetch(`${API}/${path.replace(/^\//, "")}`, {
        headers: {
          Accept: "application/json",
          "OData-MaxVersion": "4.0",
          "OData-Version": "4.0",
        },
        credentials: "same-origin",
      });
      const txt = await res.text().catch(() => "");
      let data: any = {};
      try { data = txt ? JSON.parse(txt) : {}; } catch {}
      if (!res.ok) throw new Error(data?.error?.message || `${res.status} ${res.statusText}`);
      return data;
    }

    const stripBraces = (g: any) => String(g || "").replace(/[{}]/g, "");
    const CAP = 50_000;

    // ── 1) Resolve solution (try unique name first, fall back to display name) ──
    const enc = (s: string) => s.replace(/'/g, "''");
    let solRes = await get(
      `solutions?$select=solutionid,friendlyname&$filter=uniquename eq '${enc(solutionName)}'&$top=1`
    );
    if (!solRes.value?.[0]) {
      solRes = await get(
        `solutions?$select=solutionid,friendlyname&$filter=friendlyname eq '${enc(solutionName)}'&$top=1`
      );
    }
    const sol = solRes.value?.[0];
    if (!sol) throw new Error(`Solution not found: ${solutionName}`);
    const solutionId = stripBraces(sol.solutionid);
    const solutionFriendlyName: string = sol.friendlyname || solutionName;

    // ── 2) Get entity MetadataIds in solution (componenttype=1) ───────────────
    const compRes = await get(
      `solutioncomponents?$select=objectid&$filter=_solutionid_value eq ${solutionId} and componenttype eq 1`
    );
    const metadataIds = new Set<string>(
      (compRes.value || []).map((c: any) => stripBraces(c.objectid).toLowerCase()).filter(Boolean)
    );
    if (!metadataIds.size) throw new Error("No entity components found in this solution.");

    // ── 3) Get entity details (LogicalName, EntitySetName, DisplayName, PrimaryId) ─
    const entRes = await get(
      `EntityDefinitions?$select=LogicalName,EntitySetName,DisplayName,PrimaryIdAttribute,MetadataId`
    );
    const entities = (entRes.value || []).filter((e: any) =>
      metadataIds.has(stripBraces(e.MetadataId).toLowerCase())
    );
    if (!entities.length) throw new Error("Could not match entity metadata for solution components.");

    // ── 4) Count records via FetchXML aggregate (no 5k OData cap) ────────────
    const BATCH = 6;
    const results: Array<{ table: string; display: string; count: number; capped: boolean; error: string }> = [];

    for (let i = 0; i < entities.length; i += BATCH) {
      const batch = entities.slice(i, i + BATCH);
      const counts = await Promise.all(
        batch.map(async (e: any) => {
          const display: string = e.DisplayName?.UserLocalizedLabel?.Label || e.LogicalName;
          const entitySet: string = e.EntitySetName;
          const primaryId: string = e.PrimaryIdAttribute || "createdon";

          // FetchXML aggregate count - bypasses the 5,000 OData $count cap
          const fetchXml = `<fetch aggregate="true"><entity name="${e.LogicalName}"><attribute name="${primaryId}" alias="cnt" aggregate="count"/></entity></fetch>`;

          try {
            const countRes = await fetch(
              `${API}/${entitySet}?fetchXml=${encodeURIComponent(fetchXml)}`,
              {
                headers: {
                  Accept: "application/json",
                  "OData-MaxVersion": "4.0",
                  "OData-Version": "4.0",
                },
                credentials: "same-origin",
              }
            );
            if (!countRes.ok) {
              return { table: e.LogicalName, display, count: 0, capped: false, error: `HTTP ${countRes.status}` };
            }
            const data = await countRes.json();
            const count: number = data?.value?.[0]?.cnt ?? 0;
            const capped = count >= CAP;
            return { table: e.LogicalName, display, count, capped, error: "" };
          } catch (err: any) {
            return { table: e.LogicalName, display, count: 0, capped: false, error: err?.message || "Failed" };
          }
        })
      );
      results.push(...counts);
    }

    // ── 5) Sort by count desc, then alpha ─────────────────────────────────────
    results.sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.display.localeCompare(b.display);
    });

    // ── 6) Build rows ─────────────────────────────────────────────────────────
    const rows = results.map((r) => ({
      "Table": r.display,
      "Logical Name": r.table,
      "Record Count": r.error
        ? `⚠️ ${r.error}`
        : r.capped
          ? `50,000+`
          : r.count.toLocaleString(),
    }));

    const totalTables = results.length;
    const cappedTables = results.filter((r) => r.capped).length;
    const errorTables = results.filter((r) => r.error).length;

    let datasetName = `📊 Record Counts - "${solutionFriendlyName}" (${totalTables} tables)`;
    if (cappedTables) datasetName += ` · ${cappedTables} at 50,000+ cap`;
    if (errorTables) datasetName += ` · ${errorTables} errors`;

    return {
      __type: "interactiveTables",
      tables: [
        {
          datasetName,
          gridOptions: {
            allowHtml: true,
            showFooter: false,
            showRenderTime: true,
            enableSearch: true,
            enableFilters: true,
            enableSorting: true,
            enableResizing: true,
            collapsed: false,
            columnOrder: ["Table", "Logical Name", "Record Count"],
          },
          rows,
        },
      ],
    };
  } catch (err: any) {
    return `<div class="error-box">❌ Error: ${err?.message || err}</div>`;
  }
}
