# User Details (Roles, Teams etc)

<img src="screenshots/user-details/user-details.png" alt="User Details - roles, teams, field security profiles, and settings for a user" />

---

User Details shows a complete picture of a specific user in Dynamics 365 - their key fields, security roles, team memberships, roles inherited via teams, field security profiles, and user settings. All in one place without navigating across multiple areas.

Use the editing actions primarily in development and test environments. Before applying a change, review the user, environment, and selected items in the dialog. Changes take effect in Dataverse and can affect what the user can access. For production changes, follow your organisation’s change process.

Click **Edit settings** to update the selected user’s time zone, date format, time format, or currency symbol. Review the values and click **Save changes** to apply them.

Click **Add roles**, **Add teams**, or **Add profiles** to open a picker. Check as many items as you need, then click the Add button in the picker. To remove assignments, check their rows in the grid, click **Remove selected**, and confirm the list. The grid refreshes after each batch and opens the section you changed. Dataverse checks permissions for every assignment and the dialog lists any failures. The **Roles via teams** section reflects the user’s memberships. Dataverse-managed and Microsoft Entra-managed teams follow their own membership rules. [Dataverse security roles](https://learn.microsoft.com/en-us/power-platform/admin/assign-security-roles) · [Dataverse team management](https://learn.microsoft.com/en-us/power-platform/admin/manage-teams)

**Add roles** shows the selected user’s business unit and lists available roles from that unit. Scroll down in any Add picker to load more roles, teams, or profiles. Selections carry over across pages and searches. [Dataverse security roles](https://learn.microsoft.com/en-us/power-platform/admin/assign-security-roles) · [Dataverse Web API paging](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/query/page-results)

The username field is pre-filled from the currently logged in user. Clear it to search for a different user.

---

## Inputs

| Input | Description |
|-------|-------------|
| Username | Email address of the user to inspect. Pre-filled from the current session. |

---

## What It Shows

Six collapsible grids, each covering a different aspect of the user:

| Grid | What is listed |
|------|----------------|
| **User (key fields)** | Full name, email, disabled status, mobile phone, business unit, BU hierarchy chain, and manager |
| **User Settings** | Date format, time format, currency symbol, and timezone |
| **Direct Roles** | Security roles assigned directly to the user, with the role's business unit |
| **Teams** | Teams the user is a member of, with team type (Owner / Access) and business unit |
| **Roles via Teams** | Security roles the user inherits through team membership, showing which team provides each role |
| **Field Security Profiles** | Field security profiles assigned directly to the user |

Role names link to the role editor in Power Platform Admin Center. Team names link to the team record in Dynamics 365.

---

## Tips & Notes

- **Direct vs team roles** - the Direct Roles grid shows only roles assigned to the user account. The Roles via Teams grid shows roles the user has because of team membership. Both are needed for a complete security picture.
- **Field Security Profiles** - only profiles assigned directly to the user are shown. Profiles assigned via teams are not included.
- **BU chain** - the User key fields grid shows the full business unit hierarchy from root to the user's BU (e.g. `Root → Region → Team`).
- **Disabled users** - the tool will find and display disabled users. The `isdisabled` field in the key fields grid indicates their status.
