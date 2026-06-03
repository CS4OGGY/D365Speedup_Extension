# Search Users by Role

<img src="screenshots/search-users-by-role/search-users-by-role.png" alt="Search Users by Role - find all active users assigned to a security role" />

---

Search Users by Role finds all active users assigned to a specific security role and shows their name, email, and business unit.

---

## Inputs

| Input | Description |
|-------|-------------|
| Security Role Name | Display name of the role to search for (e.g. `Sales Manager`, `System Administrator`) |

Exact name match including capitalisation. If the same role name exists at multiple business unit levels, users from all matching roles are included and deduplicated.

---

## Output Grid

| Column | Description |
|--------|-------------|
| Full Name | User display name, links to the user record in Dynamics 365 |
| Email | Primary email address |
| Business Unit | The user's home business unit |

Results are sorted alphabetically by full name. Disabled users are excluded.

---

## Tips & Notes

- **Exact match** - if no results appear, verify the role name in Settings > Security > Security Roles.
- **Team-based assignments** - only users with the role assigned directly to their account are returned. Users who inherit the role via a team are not included.
- **Business unit** - shows the user's home BU, not the BU level of the role assignment.
