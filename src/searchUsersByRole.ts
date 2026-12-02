
interface RunValues {
  roleName?: string;
}

export async function run({ roleName }: RunValues = {}): Promise<any> {
  try {
    if (!roleName) throw new Error("Security role name is required.");

    const win = window as any;
    const XrmContext = win.Xrm || win.parent?.Xrm || win.top?.Xrm;
    if (!XrmContext) throw new Error("Xrm context not found. Please open a Dynamics 365 CE page.");

    const globalCtx = XrmContext.Utility.getGlobalContext();
    const client: string = globalCtx.getClientUrl();

    const API = `${client}/api/data/v9.2`;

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

    const q = (s: string) => s.replace(/'/g, "''");
    const stripBraces = (g: any) => String(g || "").replace(/[{}]/g, "");
    const link = (href: string, text: string) => `<a href="${href}" target="_blank" class="link-cell">${text}</a>`;

    // ── 1) Find matching roles by name ────────────────────────────────────────
    const rolesRes = await get(
      `roles?$select=roleid,name,_businessunitid_value&$filter=name eq '${q(roleName)}'&$orderby=name`
    );
    const roles: any[] = rolesRes.value || [];
    if (!roles.length) {
      return `<div class="error-box">❌ No security role found with name: <b>${roleName}</b></div>`;
    }

    // ── 2) For each matching role, get assigned users via navigation property ─
    // Roles can exist at multiple BU levels, so there may be more than one match.
    const userMap = new Map<string, any>(); // keyed by systemuserid to deduplicate

    for (const role of roles) {
      const roleId = stripBraces(role.roleid);
      const usersRes = await get(
        `roles(${roleId})/systemuserroles_association` +
        `?$select=systemuserid,fullname,internalemailaddress,isdisabled,_businessunitid_value` +
        `&$filter=isdisabled eq false` +
        `&$orderby=fullname`
      );
      for (const u of usersRes.value || []) {
        userMap.set(stripBraces(u.systemuserid), { ...u, _roleName: role.name, _roleId: roleId });
      }
    }

    if (!userMap.size) {
      return `<div class="error-box">⚠️ No active users are assigned the role: <b>${roleName}</b></div>`;
    }

    // ── 3) Resolve Business Unit names ───────────────────────────────────────
    const buIds = new Set<string>(
      [...userMap.values()].map((u) => stripBraces(u._businessunitid_value)).filter(Boolean)
    );
    const buNames = new Map<string, string>();
    await Promise.all(
      [...buIds].map(async (id) => {
        try {
          const r = await get(`businessunits(${id})?$select=name`);
          buNames.set(id, r.name || id);
        } catch { buNames.set(id, id); }
      })
    );

    // ── 4) Build rows ─────────────────────────────────────────────────────────
    const userUrl = (id: string) =>
      `${client}/main.aspx?etn=systemuser&pagetype=entityrecord&id=${id}`;

    const rows = [...userMap.values()]
      .sort((a, b) => (a.fullname || "").localeCompare(b.fullname || ""))
      .map((u) => {
        const uid = stripBraces(u.systemuserid);
        const buId = stripBraces(u._businessunitid_value);
        return {
          "Full Name": link(userUrl(uid), u.fullname || "(no name)"),
          "Email": u.internalemailaddress || "",
          "Business Unit": buNames.get(buId) || buId,
        };
      });

    return {
      __type: "interactiveTables",
      tables: [
        {
          datasetName: `👥 Users with role "${roleName}" (${rows.length})`,
          gridOptions: {
            allowHtml: true,
            showFooter: false,
            showRenderTime: true,
            enableSearch: true,
            enableFilters: true,
            enableSorting: true,
            enableResizing: true,
            collapsed: false,
            columnOrder: ["Full Name", "Email", "Business Unit"],
          },
          rows,
        },
      ],
    };
  } catch (err: any) {
    return `<div class="error-box">❌ Error: ${err?.message || err}</div>`;
  }
}
