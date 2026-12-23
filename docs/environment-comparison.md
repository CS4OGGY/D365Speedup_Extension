# Environment Comparison

![Environment Comparison Output showing differences between DEV and UAT](screenshots/environment-comparison/results.png)

*Example shown with sample data.*

Open a model-driven app in the target environment and click the **D365 SpeedUp** toolbar icon there. Then open **Metadata & Dev → Environment Comparison** from the Dynamics tab you want to use as the source. Choose **Refresh environments** if you connected the target after opening the tool. Select **Confirm target** to verify the signed-in user and organization in both tabs. SpeedUp uses Chrome's temporary tab access. Keep both tabs open while comparing, and click the toolbar icon again if Chrome ends access after you leave the site. [Chrome temporary tab access](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab)

![Environment Comparison Input showing the source and confirmed target and available filters](screenshots/environment-comparison/scan-options.png)

Choose the whole environment or selected solutions and select the component types to compare. Use **Publishers** with either scope to narrow the comparison. Search by publisher name, unique name, or prefix. Leaving the selection empty includes all publishers allowed by the other filters. A matching component can qualify from either environment. The management filter also keeps a match when either side has the selected management state, so unmanaged development components can be compared with their managed deployments.

The **Output** tab lists differences, missing components, identical components, ambiguous matches, and items that could not be compared. Identical rows are hidden by default. Select a component for side-by-side properties, normalized JSON, and links to its source and target. CSV export includes every row that matches the grid filters.

![Side-by-side comparison of a solution version in DEV and UAT](screenshots/environment-comparison/property-details.png)

Publisher classification uses the labels saved in Environment Change Tracker and evidence from the two solution directories. Publisher identity can be unavailable, particularly for managed packages in production. Unclassified components stay in the results. Use **Comparison coverage** to check whether permissions, API capabilities, or incomplete membership affect the results.

The tool compares exposed metadata and loads additional column definitions, Custom API signatures, and role privileges when requested. Raw web resource code, process bodies, form and view payloads, plug-in binaries and configuration, environment variable values, and connection credentials can contain sensitive data and are excluded. Matching metadata alone is reported as **Unable to compare** when a full comparable definition is unavailable.

All Dataverse requests are read-only and run through the signed-in tabs. [Microsoft Dataverse Web API metadata](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/query-metadata-web-api)
