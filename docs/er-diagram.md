# ER Diagram and Relational Schema

GitHub and VS Code (with a Mermaid extension) render this diagram directly. To get a PNG for the report,
paste the code block into https://mermaid.live and export it as `docs/er-diagram.png`.

```mermaid
erDiagram
    BOOK ||--o{ BOOK_COPY : "has (0..*)"
    BOOK ||--o{ RESERVATION : "is reserved in (0..*)"
    MEMBER ||--o{ LOAN : "borrows (0..*)"
    MEMBER ||--o{ RESERVATION : "places (0..*)"
    BOOK_COPY ||--o{ LOAN : "is issued in (0..*)"

    BOOK {
        BIGINT book_id PK
        VARCHAR isbn UK "NOT NULL"
        VARCHAR title "NOT NULL"
        VARCHAR author_name "NOT NULL, searchable"
        VARCHAR publisher "optional"
        VARCHAR category "optional"
        INT publication_year "optional"
    }
    MEMBER {
        BIGINT member_id PK
        VARCHAR membership_number UK "NOT NULL"
        VARCHAR full_name "NOT NULL"
        VARCHAR email UK "NOT NULL"
        VARCHAR phone "optional"
        DATE join_date "NOT NULL"
        VARCHAR member_status "ACTIVE|INACTIVE|SUSPENDED"
    }
    BOOK_COPY {
        BIGINT copy_id PK
        BIGINT book_id FK "NOT NULL"
        VARCHAR accession_number UK "NOT NULL"
        VARCHAR shelf_location "optional"
        VARCHAR copy_status "AVAILABLE|ISSUED|MAINTENANCE|LOST"
        VARCHAR condition_notes "optional"
    }
    LOAN {
        BIGINT loan_id PK
        VARCHAR loan_number UK "NOT NULL"
        BIGINT copy_id FK "NOT NULL"
        BIGINT member_id FK "NOT NULL"
        DATE issue_date "NOT NULL"
        DATE due_date "NOT NULL"
        DATE return_date "optional (NULL until returned)"
        VARCHAR loan_status "ACTIVE|OVERDUE|RETURNED"
    }
    RESERVATION {
        BIGINT reservation_id PK
        BIGINT book_id FK "NOT NULL"
        BIGINT member_id FK "NOT NULL"
        DATE reservation_date "NOT NULL"
        DATE expiry_date "NOT NULL"
        VARCHAR reservation_status "ACTIVE|FULFILLED|CANCELLED|EXPIRED"
    }
```

## Relationships

| Parent | Child | Cardinality | Notes |
|---|---|---|---|
| Book | BookCopy | 1 : 0..* | One title has zero or more physical copies. Each copy must belong to exactly one book. |
| Book | Reservation | 1 : 0..* | A title can have zero or more reservations. |
| Member | Loan | 1 : 0..* | A member can have zero or more loans (history kept after return). |
| Member | Reservation | 1 : 0..* | A member can have zero or more reservations. |
| BookCopy | Loan | 1 : 0..* | A copy can appear in many loans over time, but **at most one open loan** at a time. |

Optional (nullable) attributes: `publisher`, `category`, `publication_year`, `phone`, `shelf_location`,
`condition_notes`, `return_date`. All foreign keys are mandatory (NOT NULL), so every child row must have a parent.

## Business rules enforced in the database

| Rule | How |
|---|---|
| Unique ISBN, membership number, email, accession number, loan number | `UNIQUE` constraints |
| Only one open (not RETURNED) loan per copy | Generated column `loans.active_copy_id` + `UNIQUE` key |
| Only one ACTIVE reservation per member per title | Generated column `reservations.active_key` + `UNIQUE` key |
| Due date not before issue date; expiry not before reservation date | `CHECK` constraints |
| Children cannot reference missing parents | `FOREIGN KEY` constraints (InnoDB) |

The same rules are also checked in the Spring Boot service layer, which returns clear error messages.
The database constraints are a final safety net.
