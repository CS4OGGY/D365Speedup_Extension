# User Details (Roles, Teams etc)

<img src="screenshots/user-details/user-details.png" alt="User Details - roles, teams, field security profiles, and settings for a user" />

---

User Details shows a complete picture of a specific user in Dynamics 365 - their key fields, security roles, team memberships, roles inherited via teams, field security profiles, and user settings. All in one place without navigating across multiple areas.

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
