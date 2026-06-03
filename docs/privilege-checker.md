# Privilege Checker

<img src="screenshots/privilege-checker/privilege-checker.png" alt="Privilege Checker - table privileges for a user with access levels and contributing roles" />

---

Privilege Checker shows what table-level privileges a user has - Read, Write, Create, Delete, Append, Append To, Assign, and Share - the access depth granted, and which security roles are providing each privilege.

---

## Inputs

| Input | Description |
|-------|-------------|
| User Email | Email address of the user to check |
| Table Logical Name | The table to check privileges on (e.g. `contact`, `incident`) |

---

## What It Shows

A context card confirming the matched user, followed by a privilege grid.

**Privilege grid** - one row per privilege type:

| Column | Description |
|--------|-------------|
| Privilege | Read, Write, Create, Delete, Append, Append To, Assign, or Share |
| Access Level | Best depth the user has across all their roles - None, User, Business Unit, Parent-Child BU, or Organisation |
| Granted By Roles | Security roles that grant this privilege |

Rows showing **None** mean no role grants that privilege at any depth.

---

## Tips & Notes

- **System Administrator** - if the user has the System Admin role all 8 privileges show as Organisation. System Admins bypass all table-level privilege checks.
- **Team-based roles** - roles assigned via a team (owner or access team) are included.
- **Best level shown** - if one role grants User-level Read and another grants Organisation-level Read, the result is Organisation.
- **Append vs Append To** - Append = can attach this record to another. Append To = can have other records attached to this one. Both are needed to create related records.
