# Solution Tables

<img src="screenshots/solution-tables/solution-tables.png" alt="Solution Tables - full metadata for all tables in a solution" />

---

Solution Tables lists every table in a solution with its full metadata - schema details, ownership type, capabilities, and customisation flags. Complete table inventory in one place without navigating to each table individually.

---

## Inputs

| Input | Description |
|-------|-------------|
| Solution Name | Unique name or display name of the solution (e.g. `ContosoCRM`) |

---

## Output Grid

| Column | Description |
|--------|-------------|
| Logical Name | Table logical name |
| Display Name | Table display name |
| Display Collection Name | Plural display name |
| Description | Table description |
| Schema Name | PascalCased schema name |
| Entity Set Name | OData entity set name used in API URLs |
| Ownership Type | UserOwned or OrganizationOwned |
| Primary Id Attribute | Logical name of the primary key field |
| Primary Name Attribute | Logical name of the primary name field (shown in lookups) |
| Change Tracking | Yes / No |
| Audit Enabled | Yes / No |
| Custom Entity | Yes / No - custom table or standard Microsoft table |
| Managed | Yes / No |
| Activity | Yes / No |
| Activity Party | Yes / No |
| Intersect | Yes / No - N:N intersect table |
| Adv Find | Yes / No |
| Available Offline | Yes / No |

---

## Tips & Notes

- **Unique name or display name** - unique name is tried first, then display name if not found.
- **Intersect tables** - N:N intersect tables appear if included in the solution. They have `Intersect = Yes` and typically no meaningful display name.
- **Managed + Custom Entity = No** - usually indicates a standard Microsoft table that cannot be deleted without uninstalling the managed solution.
