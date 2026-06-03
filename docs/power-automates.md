# Power Automates

<img src="screenshots/power-automates/power-automates.png" alt="Power Automates - all cloud flows in a solution with trigger and dependency details" />

---

Power Automates lists all cloud flows in a solution with their trigger configuration, table dependencies, state, and ownership details in a single grid. Full picture of what automation exists in a solution without opening each flow individually.

---

## Inputs

| Input | Description |
|-------|-------------|
| Solution Name | Unique name of the solution (e.g. `ContosoCRM`) |
| Table Logical Name | Filter flows to only those that reference a specific table (optional) |

---

## What It Shows

| Column | Description |
|--------|-------------|
| Flow Name | Display name of the flow, links to Power Automate |
| State | Enabled or Disabled |
| Trigger Type | What starts the flow (Dataverse record change, schedule, HTTP, manual, etc.) |
| Trigger Table | Table the flow is triggered on, if Dataverse-triggered |
| Change Type | Create, Update, Delete, or combination |
| Filter Columns | Columns the trigger watches for changes |
| Tables Used | Other Dataverse tables the flow reads or writes in its actions |
| Owner | Flow owner |
| Modified On | Last modification date |

Each row includes a visualizer icon to open the flow in [Flow Visualizer](flow-visualizer.md).

---

## Tips & Notes

- **Unique name only** - the solution is resolved by its unique name, not its display name.
- **Table filter** - enter a table logical name to narrow results to flows that reference that table anywhere (trigger or actions).
- **Flow Visualizer** - click the icon on any row for a full structural breakdown of that flow.
