# FetchXML Builder / Tester

<img src="screenshots/fetchxml-builder/fetchxml-builder.png" alt="FetchXML Builder / Tester - build, edit, run, and inspect FetchXML queries inside D365" />

---

FetchXML Builder / Tester lets you build, edit, run, and inspect FetchXML queries without leaving Dynamics 365. Everything runs in the active session of the logged in user.

It has two main tabs - **Input** (where you build the query) and **Output** (where results appear after running).

---

## What It Does

| # | Feature | Description |
|---|---------|-------------|
| 1 | **Build visually** | Step-by-step Design mode - pick a table, columns, filters, sort order, related table joins, and query options |
| 2 | **Edit raw XML** | Switch to the FetchXML tab to write or paste XML directly, with a live validity indicator |
| 3 | **Load from a view** | Select any system or personal view to instantly import its full query into the builder |
| 4 | **Apply XML to Design** | Paste any valid FetchXML and push it back into the visual builder to inspect or modify it |
| 5 | **Run queries** | Fetches all pages of results against the live environment with no record cap workarounds needed |
| 6 | **Normal and raw output** | Results grid with display names and clickable record links, or raw OData output for debugging |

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
