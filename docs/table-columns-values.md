# Table Columns & Values

<img src="screenshots/table-columns-values/table-columns-values.png" alt="Table Columns & Values - all columns for a table with metadata and optional record values" />

---

Table Columns & Values lists every column on a Dataverse table with its full metadata. Optionally provide a record GUID to populate the actual values for that record alongside the column definitions.

The table name is pre-filled from the current page. Clear it to search a different table.

---

## Inputs

| Input | Description |
|-------|-------------|
| Table Logical Name | Logical name of the table (e.g. `account`). Pre-filled from the current page. |
| Record Id (GUID) | Optional. GUID of a specific record to show values for. |

---

## Output Grid

| Column | Description |
|--------|-------------|
| Logical Name | Column logical name |
| Value (Display) | Formatted display value for the record (only if a Record ID was provided) |
| Value (Raw) | Raw OData value as JSON - includes id/name for lookups, value/label for option sets |
| Schema | PascalCased schema name |
| Type | Data type (String, Lookup, Picklist, DateTime, Boolean, etc.) |
| Custom | Whether this is a custom column |
| Primary Id | Whether this is the primary key column |
| Primary Name | Whether this is the primary name column |
| Valid For Read | Whether the column can be read via the API |
| Additional Details | Type-specific extras - MaxLength for strings, Targets for lookups, Options for picklists, Precision/Min/Max for numeric types, Behavior/Format for datetime |

Sorted with Primary Name first, then Primary Id, then alphabetical by logical name.

---

## Tips & Notes

- **Without a Record ID** - only column metadata is shown. Value columns are blank.
- **With a Record ID** - all values for that record are fetched and shown alongside the metadata. Lookup values show the referenced record name and GUID. Option set values show both the label and the integer value.
- **Additional Details** - for picklist, state, status, and boolean columns the options list is shown (up to 30 options). For lookup columns the target table(s) are shown.
- **Skipped columns** - columns the API refuses to return for a specific record appear in a separate collapsed grid at the bottom.
