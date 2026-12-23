# FetchXML Builder & Data Editor

<img src="screenshots/fetchxml-builder/fetchxml-builder.png" alt="FetchXML Builder / Tester - build, edit, run, and inspect FetchXML queries inside D365" />

<img src="screenshots/fetchxml-builder/fetchxml-builder.png" alt="FetchXML Builder &amp; Data Editor - build queries and work with their results inside Dynamics 365" />

---

FetchXML Builder & Data Editor lets you build and run queries, manage personal views, and edit records from the results grid. Everything runs in the active Dynamics 365 session.

It has two main tabs - **Input** (where you build the query) and **Output** (where results appear after running).

---

## What It Does

| # | Feature | Description |
|---|---------|-------------|
| 1 | **Build visually** | Step-by-step Design mode - pick a table, columns, filters, sort order, related table joins, and query options |
| 2 | **Edit raw XML** | The FetchXML tab formats the query when opened. Use Format FetchXML after editing or pasting XML. |
| 3 | **Load from a view** | Select any system or personal view to instantly import its full query into the builder |
| 4 | **Apply XML to Design** | Paste any valid FetchXML and push it back into the visual builder to inspect or modify it |
| 5 | **Run queries** | Fetches all pages of results against the live environment with no record cap workarounds needed |
| 6 | **Normal and raw output** | Results grid with display names and clickable record links, or raw OData output for debugging |
| 7 | **Copy and edit results** | Copy a cell or update a writable Dataverse field from the grid |

## Sort by related tables

In **Related Tables**, open a table card and use **Sort Order → Add sort field** below **Columns**. You can sort by fields that are absent from the query output. Use the arrows to reorder the card’s sorts and **ASC** or **DESC** to set their direction. The main **Sort Order** section lists the primary table’s sorts. When you reload a view, each related sort appears on its own table card. [FetchXML sort order](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/fetchxml/order-rows)

## Manage personal views

Select a personal view to show its update, share, and delete icons. To share it, click **Share personal view**, search for users by name or email, and select the recipients. Sharing grants read access to the saved view. Dataverse still applies each recipient’s permissions to the records in the results. [Dataverse sharing](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/security-sharing-assigning)

To delete a view, click the trash icon and confirm **Delete View**. Once Dataverse confirms deletion, the builder removes the view from the picker and keeps the current table and query open.

## Edit results

Hover over a result cell to copy its value. In the first column, click **Edit record** to highlight the row and open its writable fields. Edit the fields you want to change, then click **Save changes** to update the record. Click **Cancel** or press Escape to discard edits. SpeedUp refreshes the edited record in the grid. Use **Run** to reapply the FetchXML query if an edit affects which records it returns.

Saved rows and their edited cells stay highlighted until you refresh the grid or run the query again. Use the arrow icon in **Actions** to open the record in a new tab.

Click **New record** (the plus icon) in the results toolbar to open the query table’s create form in the current Dynamics tab. The icon is available even when the query returns no rows.

Use the checkboxes in **Actions** to select records. The header checkbox selects visible rows, and selections stay active as you filter. The results toolbar shows the selection count, followed by the action icons. Bulk Edit lists writable columns from the query. Use a field’s pencil to set a value or its eraser to clear it. Click the active icon again to leave the field unchanged. Bulk Delete asks for confirmation with the selected record count. The result summary shows any Dataverse errors, and failed records remain selected so you can review or retry them.

For user- or team-owned tables, select records and click **Assign records** in the results toolbar. Choose **Me** to assign them to the current Dataverse user, or **User or team** to find another owner. You can assign records even if the query omits the Owner column. Dataverse checks assignment privileges for each record. [Dataverse record assignment](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/security-sharing-assigning)

Select records and click **Clone records** to make a copy of each one. The dialog lists supported columns Dataverse allows you to read and set on create, including columns outside the query. Uncheck any field to omit it. A **Name prefix** of “Copy of” turns “Sample record” into “Copy of Sample record”. Dataverse generates new IDs and auto-number values. Files, images, party lists, and related child records are outside the copy. Lookup references point to the same related records. SpeedUp reruns the results query after cloning so copies that match its filters appear in the grid.

Fields used in alternate keys start unchecked so the copy skips the original’s unique values. Clone results and any Dataverse errors appear in the dialog footer.

The row editor uses Dataverse field properties to determine which fields can be edited. It supports text, numbers, dates, yes/no values, choices, lookups, and file or image uploads up to 8 MB. Save changes to a file column separately. User-local dates and times are edited in UTC. To edit related fields, run a query with the related table as the primary table. Aggregate results support copying values.

For lookups, click the magnifier and use **Search by** to pick a text column, or paste a record GUID. For lookups with more than one target table, use **Search in** first. To clear an optional lookup, click the × beside its selected value, then save the row. Multi-select choices open a checklist in a dropdown.

Click **Delete record** and confirm **Delete Record** in the dialog. The footer shows progress and the result. SpeedUp removes the corresponding rows from the grid after Dataverse confirms deletion. Dataverse checks permissions and, on tables with optimistic concurrency enabled, the record version. [Dataverse conditional operations](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/perform-conditional-operations-using-web-api)

If the record version has changed, SpeedUp refreshes that row. Bulk deletes show one review message for all refreshed records. Click **Review Records** to return to the grid and confirm deletion again.

Aggregate results, read-only fields, primary IDs, and joined rows without a record ID have no edit action. Use the Dynamics record form for specialised fields such as party lists and for larger uploads.

---

## Input - Design Steps

| Step | What it configures |
|------|--------------------|
| 1 - Table | The table to query, with optional view loading |
| 2 - Columns | Which columns to return |
| 3 - Filters | WHERE conditions with AND/OR groups, nested sub-groups, and a lookup record picker |
| 4 - Sort Order | Field and direction for ordering results |
| 5 - Related Tables | `link-entity` joins - inner, outer, any, exists, not any, and more |
| 6 - Query Options | Aggregate mode, distinct, page size, and page number |

---

## Tips & Notes

- **Load a view first** - the fastest starting point for any table. Edit from there rather than building from scratch.
- **Two-way XML editing** - paste any valid FetchXML from another source (plugin code, filter query (downloaded FetchXML), Advanced Find, etc.) into the FetchXML tab and click Apply to Design to load it into the visual builder.
- **Outer join for "records without..."** - use a 1:N outer join with a filter on the child table's primary key set to Does Not Contain Data.
- **not any join** - cleaner and better performing than an outer join approach for finding records with no related records.
- **Raw output for debugging** - if a result looks unexpected, switch to Raw Output Data to see exact OData field keys and values from the API.
- **Aggregate + Distinct** - mutually exclusive. Enabling Aggregate Mode greys out the Distinct toggle.
