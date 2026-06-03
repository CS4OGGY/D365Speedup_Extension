# Table Columns

<img src="screenshots/table-columns/table-columns.png" alt="Table Columns - all columns for a table with type, metadata, and option set details" />

---

Table Columns lists every column on a Dataverse table with its type, display name, schema name, and type-specific metadata. No record values - use [Table Columns & Values](table-columns-values.md) if you also need values for a specific record.

The table name is pre-filled from the current page. Clear it to search a different table.

---

## Inputs

| Input | Description |
|-------|-------------|
| Table Logical Name | Logical name of the table (e.g. `account`). Pre-filled from the current page. |

---

## Output Grid

| Column | Description |
|--------|-------------|
| Logical Name | Column logical name |
| Display Name | Column display name |
| Type | Data type (String, Lookup, Picklist, DateTime, Boolean, etc.) |
| Additional Details | Type-specific extras - MaxLength for strings, Targets for lookups, Options for picklists/state/status/boolean, Precision/Min/Max for numeric types, Behavior/Format for datetime |
| Schema | PascalCased schema name |
| Custom | Whether this is a custom column |
| Primary Id | Whether this is the primary key column |
| Primary Name | Whether this is the primary name column |
| Valid For Read | Whether the column can be read via the API |
| Searchable | Whether the column is available in Advanced Find |

Results are sorted alphabetically by logical name.

---

## Tips & Notes

- **Additional Details** - for picklist, state, status, and boolean columns the options are listed as `value:label` pairs (up to 30). For lookups the target table(s) are shown. For strings the max length and format are shown.
- **Table Columns vs Table Columns & Values** - this tool is metadata only. If you need to see the actual values stored on a specific record, use [Table Columns & Values](table-columns-values.md) and provide the record GUID.
