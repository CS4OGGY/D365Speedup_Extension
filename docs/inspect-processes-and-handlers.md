# Inspect Processes and Handlers

<img src="screenshots/inspect-processes-and-handlers/inspect-processes-and-handlers.png" alt="Inspect Processes and Handlers - everything wired up to a table in one place" />

---

Inspect Processes and Handlers shows everything connected to a table - classic workflows, cloud flows, form JavaScript handlers, plugin steps, and service endpoints - all in one place. No more navigating across multiple areas of the Maker Portal to build the same picture.

---

## Inputs

| Input | Description |
|-------|-------------|
| Table Logical Name | Logical name of the table to inspect (e.g. `contact`, `incident`) |
| Cloud Flows - Show | **Triggered on selected table** - flows triggered by this table only. **Selected table referenced anywhere** - all flows that reference this table in any way. |

---

## What It Shows

Five separate grids, each covering a different type of dependency:

| Grid | What is listed |
|------|----------------|
| **Classic Processes** | Background workflows, real-time workflows, actions, business rules, and dialogs |
| **Cloud Flows** | Power Automate cloud flows, with a visualizer icon to open in Flow Visualizer |
| **Form JavaScript Handlers** | Every JS event handler registered on the table's forms (OnLoad, OnSave, OnChange, etc.) |
| **Plugin Steps** | All custom and third-party plugin steps registered on the table |
| **Service Endpoints** | Azure Service Bus or Event Hub endpoints connected via plugin steps |

---

## Tips & Notes

- **Cloud Flows filter** - use "Triggered on selected table" to find flows that fire when records change. Use "Referenced anywhere" to find flows that act on this table's data without being triggered by it.
- **Filtering attributes on plugin steps** - if the filtering attributes column is empty the plugin fires on every Update. A populated list means it only fires when one of those specific columns changes.
- **JavaScript handlers** - parsed from the form XML of the table's forms. Covers OnLoad, OnSave, OnChange, and tab/section events.
- **System plugins excluded** - Microsoft built-in platform plugins are filtered out so only custom and third-party plugins are shown.
- **Flow Visualizer** - cloud flow rows include an icon to open the flow directly in the Flow Visualizer for a full structural breakdown.
