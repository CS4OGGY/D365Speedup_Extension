# D365 SpeedUp

> Accelerate Dynamics 365 customization and development with smart tools and generators.

![Store documentation](https://img.shields.io/badge/store%20documentation-1.18.92-blue)
![Manifest](https://img.shields.io/badge/manifest-v3-green)
![Chrome](https://img.shields.io/badge/Chrome-supported-yellow?logo=google-chrome)
![Edge](https://img.shields.io/badge/Edge-supported-blue?logo=microsoft-edge)

A browser extension for **Dynamics 365 / Dataverse** developers and administrators. Run queries, inspect metadata, generate code, check security, and troubleshoot - all from a compact popup or side panel, directly in the context of your active D365 session.

[Browse the tool guides](docs/README.md)

These guides cover the **1.18.92** browser-store build. Check **Info** in SpeedUp for your installed version. The source on the default branch may be an earlier version.

### Install

[![Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-Install-4285F4?logo=google-chrome&logoColor=white)](https://chromewebstore.google.com/detail/d365-speedup/nkkdjpodpjiapfjadekpdoamfjoobkfk?authuser=0&hl=en-GB)
[![Microsoft Edge Add-ons](https://img.shields.io/badge/Edge_Add--ons-Install-0078D4?logo=microsoft-edge&logoColor=white)](https://microsoftedge.microsoft.com/addons/detail/d365-speedup/beldanjimbjnmpkegipagbamghpgjgik)

![SpeedUp Favorites showing the pinned tool cards and What?s New](docs/screenshots/favorites-1.18.92.png)

---

## Highlights

- **Popup and side panel** - open as a floating popup or pin as a persistent side panel so tools stay visible while you navigate D365
- **Dark mode** - toggle between light and dark theme from the top bar
- **Favorites** - click the heart to pin a tool, then drag cards to arrange them in the order you want
- **Auto-fill from context** - table name, record ID, and user email are pre-filled from the active D365 page wherever possible
- **Uses your Dynamics sign-in** - tools run in your existing Dataverse session. Environment Comparison uses the two Dynamics tabs you connect.
- **Interactive results** - all grids support search, sort, filter, resize, and direct record links

---

## Tools

### 🗄️ Data & Quality

| Tool | Description | Docs |
|------|-------------|------|
| **FetchXML Builder & Data Editor** | Build queries, manage personal views, and edit Dataverse records from the results. | [Docs](docs/fetchxml-builder-tester.md) |
| **Audit History** | Inspect captured changes to a Dataverse record. | [Docs](docs/audit-history.md) |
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
| **Ribbon Editor** | Inspect and edit classic commands on model-driven app grids, forms, and subgrids. | [Docs](docs/command-bar-editor.md) |
| **Environment Change Tracker** | Review recent customisation changes and deployment history in the connected Dataverse environment. | [Docs](docs/environment-change-tracker.md) |
| **Environment Comparison** | Compare customisations and solution versions in two signed-in Dataverse environments. | [Docs](docs/environment-comparison.md) |
| **Dataverse API/Action Tester** | Preview and run Dataverse functions and actions. | [Docs](docs/dataverse-api-action-tester.md) |
| **Plug-in Registration** | Register DLLs, event steps, images, webhooks, and Azure service endpoints in Dataverse. | [Docs](docs/plugin-registration.md) |
| **Column Dependencies** | Find everything that references a specific column - forms, views, workflows, charts, cloud flows, and plugin steps. | [Docs](docs/column-dependencies.md) |
| **Table List & Properties** | List all tables in a solution with full metadata - schema, ownership, capabilities, and customisation flags. | [Docs](docs/solution-tables.md) |
| **C# Table Model** | Generate a C# early-bound wrapper class for a Dataverse table with typed properties and option set enums. | [Docs](docs/generate-wrapper.md) |
| **Table Columns** | List every column on a table with type, display name, schema, and type-specific metadata. | [Docs](docs/table-columns.md) |
| **Relationship Diagram Schema** | Explore table relationships in an interactive diagram and copy the Mermaid schema. | [Docs](docs/generate-relationship-diagram.md) |
| **Find Field on Form** | Locate every occurrence of a field on an open record form with tab, section, visibility, and position details. | [Docs](docs/find-field-on-form.md) |
| **Show Logical Names** | Highlight logical names in field, tab, and section labels on the active record form. | [Docs](docs/show-logical-names.md) |
| **Form Dev Mode** | Reveal hidden form elements, unlock editable fields, and clear client-side required markers. | [Docs](docs/god-mode.md) |

### 🛡️ Security & Access

| Tool | Description | Docs |
|------|-------------|------|
| **Search Users by Security Role** | Find and add active users for a selected security role. | [Docs](docs/search-users-by-role.md) |
| **User Details (Roles, Teams etc)** | Full security picture for a user - direct roles, team memberships, roles via teams, field security profiles, and user settings. | [Docs](docs/user-details.md) |
| **Privilege Checker (User + Table)** | Check what table privileges a user has and which security roles grant them. | [Docs](docs/privilege-checker.md) |
| **Impersonate User** | Use the selected user's Dataverse access in the current Dynamics tab. | [Docs](docs/impersonation.md) |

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
2. Click the **D365 SpeedUp** icon in the toolbar to open the extension
3. Select a tool from the list - use **Favourites** for quick access to your most used tools
4. Fill in the required inputs (many auto-populate from the current page context)
5. Click **Run** to execute
6. Results appear as interactive grids or copyable code

**Tip:** Click the side panel icon in the top bar to switch to a persistent side panel view, keeping the tool open while you navigate D365.

To transfer your favourites between Chrome profiles, open the import/export icon on the **Favorites** tab and choose **Export JSON**. In the other profile, choose the file in the same dialog, review the import, and click **Replace favorites**. The JSON contains the selected tool IDs in order.

---

## Privacy

D365 SpeedUp reads data from the Dynamics 365 or Dataverse environment you open to provide the tools you use. Depending on the tool, that data may include record values, table and form metadata, names, email addresses, user settings, and access assignments. The extension does not send this data to the extension publisher or to an analytics service.

When you apply a change, SpeedUp sends the relevant values to your Dataverse environment using the active Dynamics session. For example, **User Details** can update a selected user’s settings and add or remove role, team, and field security profile assignments. Dataverse checks the permissions for those requests. Prefer a development or test environment and verify the target user and environment before applying changes.

SpeedUp stores preferences such as favourites, theme, What’s New badges, and remembered selections in your browser’s extension storage. Remembered selections can include environment URLs, solution and role names, record or view identifiers, and the name and ID of a selected impersonation user. Active impersonation state is kept in browser session storage. You can remove locally stored extension data by uninstalling SpeedUp. For privacy questions, [contact the project through GitHub](https://github.com/CS4OGGY/D365Speedup_Extension/issues).

---

## Tech Stack

- **TypeScript** - all tool logic in `src/`
- **Chrome Extension Manifest V3** - service worker, scripting API, side panel
- **Dataverse REST API v9.2** - all data fetched via OData / FetchXML endpoints

---

## License

MIT - see [LICENSE](LICENSE) for details.
