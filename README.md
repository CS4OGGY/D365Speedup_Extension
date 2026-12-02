# D365 SpeedUp

> Accelerate Dynamics 365 customization and development with smart tools and generators.

![Version](https://img.shields.io/badge/version-1.2.4-blue)
![Manifest](https://img.shields.io/badge/manifest-v3-green)
![Chrome](https://img.shields.io/badge/Chrome-supported-yellow?logo=google-chrome)
![Edge](https://img.shields.io/badge/Edge-supported-blue?logo=microsoft-edge)

A browser extension for **Dynamics 365 / Dataverse** developers and administrators. Run queries, inspect metadata, generate code, check security, and troubleshoot - all from a compact popup or side panel, directly in the context of your active D365 session.

### Install

[![Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-Install-4285F4?logo=google-chrome&logoColor=white)](https://chromewebstore.google.com/detail/d365-speedup/nkkdjpodpjiapfjadekpdoamfjoobkfk?authuser=0&hl=en-GB)
[![Microsoft Edge Add-ons](https://img.shields.io/badge/Edge_Add--ons-Install-0078D4?logo=microsoft-edge&logoColor=white)](https://microsoftedge.microsoft.com/addons/detail/d365-speedup/beldanjimbjnmpkegipagbamghpgjgik)

![D365 SpeedUp](docs/screenshots/main-page.png)

---

## Highlights

- **Popup and side panel** - open as a floating popup or pin as a persistent side panel so tools stay visible while you navigate D365
- **Dark mode** - toggle between light and dark theme from the top bar
- **Quick Links** - star any tool to add it to your Favourites for instant access
- **Auto-fill from context** - table name, record ID, and user email are pre-filled from the active D365 page wherever possible
- **All runs in your session** - everything executes in the active session of the logged in user, no separate credentials needed
- **Interactive results** - all grids support search, sort, filter, resize, and direct record links

---

## Tools

### 🗄️ Data & Quality

| Tool | Description | Docs |
|------|-------------|------|
| **FetchXML Builder / Tester** | Build, edit, and run FetchXML queries visually or via raw XML. Load from views, join related tables, aggregate, and inspect results. | [Docs](docs/fetchxml-builder-tester.md) |
| **Table Columns & Values** | List every column on a table with metadata and optionally the display and raw values for a specific record GUID. | [Docs](docs/table-columns-values.md) |
| **Record Counts** | Count records in every table in a solution, sorted largest to smallest. | [Docs](docs/record-counter.md) |

### 🔁 Processes

| Tool | Description | Docs |
|------|-------------|------|
| **Power Automates (Cloud Flows)** | List all cloud flows in a solution with trigger configuration, table dependencies, state, and ownership. | [Docs](docs/power-automates.md) |
| **Table Processes & JS Handlers** | Everything wired to a table in one place - workflows, cloud flows, JS handlers, plugin steps, and service endpoints. | [Docs](docs/inspect-processes-and-handlers.md) |

### 💻 Metadata & Dev

| Tool | Description | Docs |
|------|-------------|------|
| **Column Dependencies** | Find everything that references a specific column - forms, views, workflows, charts, cloud flows, and plugin steps. | [Docs](docs/column-dependencies.md) |
| **Table List & Properties** | List all tables in a solution with full metadata - schema, ownership, capabilities, and customisation flags. | [Docs](docs/solution-tables.md) |
| **C# Table Model** | Generate a C# early-bound wrapper class for a Dataverse table with typed properties and option set enums. | [Docs](docs/generate-wrapper.md) |
| **Table Columns** | List every column on a table with type, display name, schema, and type-specific metadata. | [Docs](docs/table-columns.md) |
| **Relationship Diagram Schema** | Generate a Mermaid ER diagram of table relationships in a solution. Copied to clipboard instantly. | [Docs](docs/generate-relationship-diagram.md) |
| **Find Field on Form** | Locate every occurrence of a field on an open record form with tab, section, visibility, and position details. | [Docs](docs/find-field-on-form.md) |

### 🛡️ Security & Access

| Tool | Description | Docs |
|------|-------------|------|
| **Search Users by Security Role** | Find all active users assigned to a specific security role. | [Docs](docs/search-users-by-role.md) |
| **User Details (Roles, Teams etc)** | Full security picture for a user - direct roles, team memberships, roles via teams, field security profiles, and user settings. | [Docs](docs/user-details.md) |
| **Privilege Checker (User + Table)** | Check what table privileges a user has and which security roles grant them. | [Docs](docs/privilege-checker.md) |

### 🐞 Troubleshooting

| Tool | Description | Docs |
|------|-------------|------|
| **Plugin Table Trace Logs** | View recent plugin execution trace logs for a table within a configurable time window. | [Docs](docs/plugin-trace-logs.md) |
| **Flows Health Check** | Live run dashboard for all cloud flows - total runs, success vs failure, last run status, and last error. Includes Flow Visualizer for structural breakdown of any flow. | [Docs](docs/flow-health-check.md) |

---

## Quick Links

The **Quick Links** tab provides one-click shortcuts to commonly used D365 admin pages, generated dynamically from your current environment:

| Link | Destination |
|------|-------------|
| Advanced Find (Classic) | Classic Advanced Find query builder |
| Solutions (Classic) | Solutions list in the classic interface |
| Solutions (Modern) | Solutions list in Power Apps Maker Portal |
| Plugin Trace Logs | Plugin trace log list in D365 |
| Data Import | Data import jobs list |
| Duplicate Detection Rules | Duplicate detection rules list |
| Bulk Delete Jobs | Bulk delete operations list |
| Power Apps Admin | Your environment hub in Power Platform Admin Center |
| Known Issues | Microsoft Power Platform known issues page |
| D365 Diagnostics | D365 diagnostics page for the current environment |

All links open in a new tab. Quick Links requires a D365 page to be open to resolve the environment URLs.

---

## Requirements

- **Browser:** Google Chrome or Microsoft Edge (Manifest V3)
- **Environment:** Dynamics 365 CE / Dataverse model-driven app must be open in the active tab
- The extension runs in the context of the D365 page using the `Xrm` API - it will not work on non-D365 pages

---

## Usage

1. Navigate to a Dynamics 365 / Dataverse model-driven app page in Chrome or Edge
2. Click the **D365 SpeedUp** icon in the toolbar to open the popup
3. Select a tool from the list - use **Favourites** for quick access to your most used tools
4. Fill in the required inputs (many auto-populate from the current page context)
5. Click **Run** to execute
6. Results appear as interactive grids or copyable code

**Tip:** Click the side panel icon in the top bar to switch to a persistent side panel view, keeping the tool open while you navigate D365.

---

## Privacy

No data is collected or transmitted externally. All operations run entirely within your active browser tab. The extension stores your favourites and theme preference locally in the browser.

---

## Tech Stack

- **TypeScript** - all tool logic in `src/`
- **Chrome Extension Manifest V3** - service worker, scripting API, side panel
- **Dataverse REST API v9.2** - all data fetched via OData / FetchXML endpoints

---

## License

MIT - see [LICENSE](LICENSE) for details.
