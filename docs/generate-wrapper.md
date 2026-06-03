# Generate Wrapper

<img src="screenshots/generate-wrapper/generate-wrapper.png" alt="Generate Wrapper - generate a C# early-bound wrapper class for a Dataverse table" />

---

Generate Wrapper produces a C# early-bound wrapper class for any Dataverse table. The generated class includes typed properties grouped by data type, constants for field logical names, and enums for all option sets - ready to paste into a plugin or custom code project.

---

## Inputs

| Input | Description |
|-------|-------------|
| Table Logical Name | Logical name of the table to generate a wrapper for (e.g. `contact`) |
| Display Name | Class name to use in the generated code |
| Base Class | Inheritance pattern - Basic (CRMBase) or other available base classes |

---

## What It Produces

A C# class copied to your clipboard containing:

- Typed properties for every column on the table, grouped by data type
- String constants for all field logical names
- Enums for every option set column (picklist, state, status)

Paste it directly into your plugin or C# project as a starting point for early-bound access patterns.

---

## Tips & Notes

- **Clipboard output** - the generated class is copied to your clipboard. There is no on-screen editor.
- **All columns included** - every column on the table is included regardless of whether it is in a solution.
- **Enums reflect current metadata** - option set enums are generated from live metadata at the time you run the tool. Re-run if option set values have changed.
