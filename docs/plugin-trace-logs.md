# Plugin Trace Logs

<img src="screenshots/plugin-trace-logs/plugin-trace-logs.png" alt="Plugin Trace Logs - recent plugin execution entries for a table" />

---

Plugin Trace Logs retrieves plugin execution trace log entries for a specific table within a configurable time window. Quick view of recent plugin activity, execution times, and failure messages without navigating to the Settings area of Dynamics 365.

Plugin trace logging must be enabled in your environment for entries to appear - go to **Settings > Administration > System Settings > Customization** and set plugin tracing to **All** or **Exception**.

---

## Inputs

| Input | Description |
|-------|-------------|
| Table Logical Name | Logical name of the table to filter logs for (e.g. `contact`) |
| Time Range | How far back to look: `1h`, `24h`, `7d`, or `30d`. Defaults to 24h. |

---

## Output Grid

| Column | Description |
|--------|-------------|
| Execution Start | When the plugin execution started |
| Trace | Link to open the full trace log record in Dynamics 365 |
| Type Name | Full class name of the plugin |
| Message | SDK message name the plugin fired on (e.g. Create, Update) |
| Operation | Operation type decoded from the log (Create, Update, Delete, Assign, Associate, etc.) |
| Mode | `Sync` or `Async` |
| Depth | 1 = top-level, higher = triggered by another plugin |
| Duration (ms) | Execution time in milliseconds |

---

## Tips & Notes

- **Message vs Operation** - `Message` is the raw SDK message name. `Operation` is decoded from a separate integer field. They often match but can differ.
- **Depth** - a depth greater than 1 means the plugin was triggered by another plugin or workflow, not a direct user action.
- **Duration** - high durations on synchronous pre-operation plugins directly affect user-perceived save time.
- **Trace log expiry** - Dynamics 365 deletes trace logs after a configured retention period. Export before they are purged if you need to keep them.
