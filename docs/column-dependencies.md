# Column Dependencies

<img src="screenshots/column-dependencies/column-dependencies.png" alt="Column Dependencies - see where a column is used across forms, views, workflows, charts, cloud flows, and plugin steps" />

---

Column Dependencies finds every place a specific column is referenced inside Dynamics 365 - across forms, views, workflows, charts, cloud flows, and plugin steps - all in one place.

---

## What It Shows

| # | Area | What is checked |
|---|------|-----------------|
| 1 | **Forms** | Every form the column appears on, with the tab and section location |
| 2 | **Views** | Public and personal views where the column is displayed or used as a filter |
| 3 | **Workflows & Business Rules** | Classic workflows, real-time workflows, and business rules referencing the column |
| 4 | **Charts** | System and personal charts using the column as a series, category, or measure |
| 5 | **Cloud Flows** | Power Automate flows where the column appears in a trigger filter or action |
| 6 | **Plugin Steps** | Plugin steps that have the column listed as a filtering attribute |

Each area has its own collapsible grid with a record count. Empty grids are shown as zero rather than hidden, so you can confirm a category has no usages at a glance.

---

## Inputs

| Input | Description |
|-------|-------------|
| Table Logical Name | Logical name of the table (e.g. `salesorder`). Pre-filled from the current page if you are on a record. |
| Column | Logical name of the column to inspect (e.g. `statuscode`). Searchable by display name. |

---

## Tips & Notes

- **Plugin filtering attributes only** - the Plugin Steps grid shows steps where the column is explicitly in the filtering attributes list, not every plugin that happens to read the column in code.
- **Draft workflows included** - inactive workflows are shown because they can be activated at any time.
- **Personal views and charts** - items owned by other users are included, so changes may affect colleagues' personalised views.
