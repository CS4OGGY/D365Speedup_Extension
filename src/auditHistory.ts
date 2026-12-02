
interface RunValues {
  logicalName?: string;
  recordId?: string;
  fieldLogicalName?: string;
}

function formatAuditValue(val: any): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "object") {
    if ("FormattedValue" in val && val.FormattedValue !== null && val.FormattedValue !== undefined) return String(val.FormattedValue);
    if ("Value" in val && val.Value !== null && val.Value !== undefined) return String(val.Value);
    return JSON.stringify(val);
  }
  return String(val);
}

export async function run({ logicalName, recordId, fieldLogicalName }: RunValues = {}): Promise<any> {
  try {
    if (!logicalName) throw new Error("Table logical name is required.");
    if (!recordId) throw new Error("Record ID is required.");

    const win = window as any;
    const XrmCtx = win.Xrm || win.parent?.Xrm || win.top?.Xrm;
    if (!XrmCtx) throw new Error("Xrm context not found. Please open a Dynamics 365 page.");

    const cleanId = (recordId || "").trim().replace(/[{}]/g, "").toLowerCase();
    const isGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(cleanId);
    if (!isGuid) throw new Error("Record ID does not look like a valid GUID.");

    const fieldFilter = (fieldLogicalName || "").trim().toLowerCase();

    const t0 = performance.now();

    const res = await XrmCtx.WebApi.retrieveMultipleRecords(
      "audit",
      `?$select=createdon,operation,_userid_value,changedata&$filter=_objectid_value eq ${cleanId} and operation ne 4&$orderby=createdon desc&$top=500`
    );

    const fetchMs = performance.now() - t0;
    const audits: any[] = res.entities || [];

    if (audits.length === 0) {
      return `<div class="warn-box"><div class="warn-box-title">⚠ No audit history found</div><div class="warn-box-body">This record has no audit entries. This could mean the record has not been changed since audit was enabled, or auditing is not fully configured.<br/><br/>Two things need to be on for audit to work:<br/>1. <strong>Organisation-level audit</strong> - Settings &gt; Auditing &gt; Global Audit Settings<br/>2. <strong>Table-level audit</strong> - go to the table definition in Power Apps / Customizations and make sure Auditing is enabled on the table itself.</div></div>`;
    }

    const opLabel = (v: number): string =>
      ({ 1: "Create", 2: "Update", 3: "Delete", 5: "Assign", 6: "Share", 64: "Merge" } as Record<number, string>)[v] ?? String(v);

    const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const pad = (n: number) => String(n).padStart(2, "0");
    const fmt = (iso: string): string => {
      if (!iso) return "";
      const d = new Date(iso);
      return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    };

    // ---- Build detail rows + collect stats ----
    const rows: any[] = [];
    const fieldCounts: Record<string, number> = {};
    const uniqueUsers = new Set<string>();
    let totalTransactions = 0;

    // audits are ordered desc - last in array = oldest
    const createEntry = audits[audits.length - 1];
    const lastEntry   = audits[0];

    for (const a of audits) {
      const user = a["_userid_value@OData.Community.Display.V1.FormattedValue"] || a._userid_value || "";
      const op   = opLabel(a.operation);
      if (user) uniqueUsers.add(user);
      totalTransactions++;

      let changes: { field: string; oldVal: string; newVal: string }[] = [];

      if (a.changedata) {
        try {
          const cd = typeof a.changedata === "string" ? JSON.parse(a.changedata) : a.changedata;
          for (const attr of (cd.changedAttributes || [])) {
            const field = attr.logicalName || attr.attributeName || "";
            if (field) fieldCounts[field] = (fieldCounts[field] || 0) + 1;
            changes.push({
              field,
              oldVal: formatAuditValue(attr.oldValue),
              newVal: formatAuditValue(attr.newValue),
            });
          }
        } catch {
          changes.push({ field: "(parse error)", oldVal: "", newVal: String(a.changedata) });
        }
      }

      if (changes.length === 0) {
        if (!fieldFilter) {
          rows.push({
            "Field": "",
            "Old Value": "",
            "New Value": "",
            "Operation": op,
            "Changed By": user,
            "Date / Time": fmt(a.createdon),
            "__sort_Date / Time": a.createdon || "",
          });
        }
      } else {
        for (const c of changes) {
          if (fieldFilter && c.field.toLowerCase() !== fieldFilter) continue;
          rows.push({
            "Field": c.field,
            "Old Value": c.oldVal,
            "New Value": c.newVal,
            "Operation": op,
            "Changed By": user,
            "Date / Time": fmt(a.createdon),
            "__sort_Date / Time": a.createdon || "",
          });
        }
      }
    }

    if (rows.length === 0 && fieldFilter) {
      return `<div class="error-box" style="border-color:#f59e0b;background:rgba(245,158,11,0.08);color:#b45309">⚠️ No audit entries found for field <strong>${fieldFilter}</strong>. Either this field has not changed or field-level audit is not enabled for it.</div>`;
    }

    // ---- Summary stats ----
    const mostChangedField = Object.entries(fieldCounts).sort((a, b) => b[1] - a[1])[0];
    const lastUser   = lastEntry["_userid_value@OData.Community.Display.V1.FormattedValue"] || lastEntry._userid_value || "";
    const createEntry2 = audits.find((a: any) => a.operation === 1);
    const firstEntry  = audits[audits.length - 1];
    const createUser  = createEntry2
      ? (createEntry2["_userid_value@OData.Community.Display.V1.FormattedValue"] || createEntry2._userid_value || "")
      : "";

    const summaryRows = [
      { "Stat": "Total save events",     "Value": String(totalTransactions) },
      { "Stat": "Unique contributors",   "Value": String(uniqueUsers.size) },
      { "Stat": "Most changed field",    "Value": mostChangedField ? `${mostChangedField[0]} (${mostChangedField[1]}x)` : "-" },
      { "Stat": "Last changed by",       "Value": lastUser ? `${lastUser} on ${fmt(lastEntry.createdon)}` : "-" },
      createUser
        ? { "Stat": "Created by",        "Value": `${createUser} on ${fmt(createEntry2!.createdon)}` }
        : { "Stat": "Created by",        "Value": `Not captured (audit was off when this record was created)` },
    ];

    return {
      __type: "interactiveTables",
      meta: { retrievedMs: Math.round(fetchMs) },
      tables: [
        {
          datasetName: `Summary`,
          gridOptions: {
            allowHtml: false,
            showRenderTime: false,
            enableSearch: false,
            enableFilters: false,
            enableSorting: false,
            enableResizing: false,
            collapsed: false,
            columnOrder: ["Stat", "Value"],
          },
          rows: summaryRows,
        },
        {
          datasetName: `Changes${fieldFilter ? ` › ${fieldFilter}` : ""}`,
          gridOptions: {
            allowHtml: false,
            showRenderTime: true,
            enableSearch: true,
            enableFilters: true,
            enableSorting: true,
            enableResizing: true,
            collapsed: false,
            columnOrder: ["Field", "Old Value", "New Value", "Operation", "Changed By", "Date / Time"],
          },
          rows,
        },
      ],
    };
  } catch (err: any) {
    const msg = String(err?.message || err || "")
      .replace(/correlationid\s*:\s*[0-9a-f-]+/gi, "")
      .trim();
    return `<div class="error-box">❌ Error: ${msg}</div>`;
  }
}
