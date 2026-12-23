# Generate Relationship Diagram

![Interactive relationship diagram focused on Account](screenshots/generate-relationship-diagram/interactive-diagram.png)

*Example shown with sample data.*

---

Relationship Diagram Schema shows how Dataverse tables in a solution relate to each other. Open **Output** to explore the interactive diagram or view the Mermaid source.

---

## Inputs

| Input | Description |
|-------|-------------|
| Solution Name | Select a solution by name or unique name |
| Table Logical Name (optional) | Restrict the diagram to relationships involving a specific table |

---

## What It Produces

**Diagram** shows the selected table in the centre with its references, tables that reference it, and many-to-many relationships. Select a connected table to inspect relationship schema names and lookup columns. When you run the tool without a table filter, use **Focus table** to move around the solution. The diagram starts with the table that has the most relationships.

**Mermaid** shows the source for the full result. Use the copy icon from either view to paste it into a Mermaid-compatible editor.
