# Environment Change Tracker

![Environment Change Tracker Input with date range, scope and change type filters](screenshots/environment-change-tracker/scan-options.png)

Open **Metadata & Dev → Environment Change Tracker** from a Dynamics 365 model-driven app. The tracker uses the environment and signed-in account from that tab. It runs with your existing Dataverse permissions and uses read-only requests.

## Scan and export

- **Input** defaults to seven days and all component types. Choose a date range, a solution or publisher scope, change types, and managed status. The user filter matches the creator for creation events and the latest modifier for modification events where Dataverse supplies those fields. Use **Also show** to include Microsoft updates, third-party updates or changes with an unknown source.
- **Run** opens **Output**, where you can follow scan progress, cancel or refresh. **Recent Changes** shows the component results. **Solution Deployment History** lists imports, uninstalls and exports for the scanned range, including failed operations where recorded. Selecting *Solution deployments* also includes matching operations in Recent Changes. The history section uses the date range, scope, management and origin filters.
- Use the grid search, headers and column filters to narrow results. Select a linked component name to open its maker page or its projected Dataverse metadata. **Copy details** and **Export CSV** use the visible, sorted rows.
- **Scan details** reports inaccessible, partial or capped sources. A cancelled scan leaves the previous results visible.

## Origins and observations

Microsoft and third-party updates are excluded by default when the tracker can establish their origin. **Advanced scan settings → Publisher labels** lets you classify publishers as Customer, Microsoft or Third-party. Solution history can identify Microsoft deployments directly. The tracker uses layer and deployment evidence to associate an individual component change. Current solution membership, publisher prefixes and management status describe ownership. Changes with insufficient attribution appear as **Unidentified** by default, including local edits to standard components and customer deployments without enough publisher evidence.

The first complete inventory establishes a local baseline. Later complete inventories can show additions, changes in selected properties and components that disappeared during the observed interval. A disappearance can also reflect changes in visibility. The tracker can report a solution deletion from a confirmed uninstall. Dataverse timestamps provide the original creation and latest modification where exposed. Intermediate versions and historical deletions without evidence are outside that coverage.

For newly created unmanaged custom tables, **Default view created by** appears if one default public view was created within a minute of the table and its creator is available. This is a lead about who may have created the table. **Created by** and the user filter still use confirmed attribution.

Schema observations are enabled by default. In **Saved scan history**, enable **Track deletions of forms, flows and other components** to compare full inventories of the selected row-based customisation types. Preferences and history are scoped to the environment and signed-in account on this device. **Clear saved scan history** resets the comparison baseline. The tracker retrieves component identity and metadata fields, user names and IDs for user filtering, and solution attribution fields. It skips business records, credentials, secret values, workflow definitions, plug-in contents and other component payloads.

## API coverage

The tracker checks the environment’s Web API contract before querying each source. Advertised properties and access vary by environment. Runtime failures appear in Scan details.

| Components | Sources and limits |
| --- | --- |
| Tables, columns and relationships | `EntityDefinitions`, expanded `Attributes` and typed `RelationshipDefinitions`. Metadata dates are projected only where advertised. |
| Global and local choices | `GlobalOptionSetDefinitions` and `RetrieveMetadataChanges` for local option sets. Date information and option values depend on the metadata returned. |
| Forms, views and web resources | `systemform`, `savedquery` and `webresource`. Views cover system views. |
| Cloud flows, workflows, business rules and business process flows | `workflow`, filtered by process category and definition type where advertised. |
| Plug-in assemblies, steps and images | `pluginassembly`, `sdkmessageprocessingstep` and `sdkmessageprocessingstepimage`. Payloads and step configuration are excluded. |
| Solutions and solution deployments | `solution`, `solutionhistorydata` and the `msdyn_solutionhistory` fallback. History retention and permissions affect coverage. |
| Model-driven apps, security roles and custom APIs | `appmodule`, `role` and `customapi`. |
| Environment variables and connection references | `environmentvariabledefinition` and `connectionreference`. Only identity and available change metadata are read. |
| Solution and publisher attribution | `publisher`, `solutioncomponent` and `msdyn_componentlayer` when exposed. Membership reads cover up to 1,200 recent components and layer reads cover up to 32 candidates per scan. |

[Dataverse Web API entity references](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/reference/entitytypes) · [Query table definitions](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/query-metadata-web-api) · [Retrieve schema changes](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/samples/retrievemetadatachanges) · [Solution history](https://learn.microsoft.com/en-us/power-apps/maker/data-platform/solution-history) · [Solution layers](https://learn.microsoft.com/en-us/power-apps/maker/data-platform/solution-layers)
