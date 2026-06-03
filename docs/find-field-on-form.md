# Find Field on Form

<img src="screenshots/find-field-on-form/find-field-on-form.png" alt="Find Field on Form - locate field occurrences, visibility, and position details" />

---

Find Field on Form locates every occurrence of a field across all tabs and sections of a form and shows the exact position, visibility, and control details for each match.

Requires an open record form in Dynamics 365 - the tool reads the live form context from the active session of the logged in user.

---

## What It Shows

Each field occurrence is returned as its own card. A summary card at the top shows the form name, table, and total count.

| Key | Description |
|-----|-------------|
| Tab | Display name of the tab |
| Tab Visible | Whether the tab is visible |
| Section | Display name of the section |
| Section Visible | Whether the section is visible |
| Control Name | Logical name of the control |
| Control Label | Display label of the control |
| Field Visible | Whether the control is visible |
| Tab Position | Position index of the tab (1-based) |
| Section Position | Position index of the section within the tab (1-based) |
| Control Position | Position index of the control within the section (1-based) |

---

## Inputs

| Input | Description |
|-------|-------------|
| Table Logical Name | Logical name of the table whose form is open (e.g. `account`) |
| Field Logical Name | Logical name of the field to find (e.g. `annualrevenue`). Searchable by display name. |
| Form Name | Name of the specific form to inspect (e.g. `Customer Overview (Sample)`) |

---

## Tips & Notes

- **Open form required** - you must have a record open in Create or Edit mode. Does not work on list views or dashboards.
- **Multiple occurrences** - a field can appear more than once on the same form. Each occurrence gets its own card.
- **Visibility** - `Field Visible`, `Tab Visible`, and `Section Visible` reflect design-time defaults. Runtime visibility may differ due to business rules or JavaScript.
- **Subgrids and non-field controls** - only attribute-bound controls are matched. Subgrids, iframes, and web resources are not included.
