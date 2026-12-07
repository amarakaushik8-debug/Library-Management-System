# Library Catalog, Membership and Lending System

A full-stack library operations system. Librarians can catalogue books and their physical copies,
register members, issue and return copies, manage reservations and track overdue loans.

| Layer | Technology |
|---|---|
| Frontend | Angular 22, TypeScript, Angular Router, HttpClient, Reactive Forms, Bootstrap 5 CSS |
| Backend | Java 21, Spring Boot 4.2, Spring Data JPA (Hibernate), Bean Validation |
| Database | MySQL 8+/9 (InnoDB) |
| Testing | Postman, JUnit 5 + Mockito, browser DevTools, MySQL Workbench |

## 1. Project structure

```
library-management-system/
├── backend/                 Spring Boot REST API (port 8080)
│   └── src/main/java/com/library/management/
│       ├── controller/      REST endpoints (Book, Member, BookCopy, Loan, Reservation, Dashboard)
│       ├── service/         Business rules and transactions
│       ├── repository/      Spring Data JPA interfaces with search queries
│       ├── model/           5 JPA entities + status enums
│       ├── dto/             Request bodies (copy, loan, return, reservation) and dashboard stats
│       ├── exception/       Custom exceptions + GlobalExceptionHandler (JSON errors)
│       └── config/          CORS for http://localhost:4200
├── frontend/                Angular app (port 4200)
│   └── src/app/
│       ├── core/            models, services (HttpClient), error interceptor
│       ├── shared/          navbar, sidebar, data-table, status-badge, confirm-dialog, toast, validators
│       └── features/        dashboard, books, members, book-copies, loans, reservations
├── database/
│   ├── schema.sql           Tables, keys and constraints
│   └── sample-data.sql      Demo data
├── postman/library-api-collection.json
└── docs/
    ├── er-diagram.md        ER diagram (Mermaid) + relationship table
    ├── PHASES.md            Phase-by-phase development and testing guide
    └── screenshots/         Screenshots for the report
```

## 2. Prerequisites

- JDK 21 or newer (`java -version`)
- Node.js 20.19+ / 22+ and npm (`node -v`)
- MySQL Server 8+ running on `localhost:3306`
- Maven is **not** required: use the included wrapper `./mvnw`

## 3. Setup and run

```bash
# 1) Database: create tables and load sample data
cd library-management-system
mysql -u root -p < database/schema.sql
mysql -u root -p library_db < database/sample-data.sql

# 2) Backend (terminal 1)
cd backend
export DB_USERNAME=root DB_PASSWORD=yourpassword   # Windows: set DB_PASSWORD=yourpassword
./mvnw spring-boot:run                             # Windows: mvnw.cmd spring-boot:run
# -> "Started LibraryManagementApplication" ; test: http://localhost:8080/api/dashboard/stats

# 3) Frontend (terminal 2)
cd frontend
npm install
npm start
# -> open http://localhost:4200
```

If your MySQL `root` user has no password (e.g. Homebrew install), you can skip `DB_PASSWORD`.
The password is read from an environment variable, so no password is stored in the code.

## 4. Database design

Five entities: **Book, Member, BookCopy, Loan, Reservation**. Author is a searchable text column
(`books.author_name`); there is no separate Author table. See [docs/er-diagram.md](docs/er-diagram.md).

- Book 1 ── 0..* BookCopy
- Book 1 ── 0..* Reservation
- Member 1 ── 0..* Loan
- Member 1 ── 0..* Reservation
- BookCopy 1 ── 0..* Loan (at most one open loan at a time)

Hibernate runs with `ddl-auto=validate`, so `schema.sql` is the single source of truth. The app refuses
to start if the entities and tables do not match.

## 5. API endpoint summary

Base URL: `http://localhost:8080/api`

| Resource | Method and path | Description |
|---|---|---|
| Books | `GET /books?search=` | List / search (title, author, ISBN, category) |
| | `GET /books/{id}` · `POST /books` · `PUT /books/{id}` · `DELETE /books/{id}` | CRUD (delete only if no copies/reservations) |
| Members | `GET /members?search=&status=` | List / search / filter by status |
| | `GET /members/{id}` · `POST /members` · `PUT /members/{id}` · `DELETE /members/{id}` | CRUD (delete only if no history) |
| | `PATCH /members/{id}/status?value=INACTIVE` | Status management |
| Book copies | `GET /book-copies?bookId=&status=` | Inventory, filter by book/status |
| | `GET /book-copies/{id}` · `POST /book-copies` · `PUT /book-copies/{id}` · `DELETE /book-copies/{id}` | CRUD (delete only if no loan history) |
| Loans | `GET /loans?status=&memberId=&copyId=` | Loan history (member history = `?memberId=`) |
| | `GET /loans/open` · `GET /loans/overdue` | Books on loan / overdue loans |
| | `POST /loans` | **Issue** a copy `{copyId, memberId, dueDate?}` |
| | `POST /loans/{id}/return` | **Return** `{damaged, conditionNotes}` |
| | `GET /loans/{id}` · `PUT /loans/{id}` · `DELETE /loans/{id}` | Read / renew `{dueDate}` / delete returned loan |
| Reservations | `GET /reservations?status=&memberId=&bookId=` | Member / title reservation history |
| | `GET /reservations/{id}` · `POST /reservations` · `PUT /reservations/{id}` · `DELETE /reservations/{id}` | CRUD; PUT `{expiryDate, reservationStatus}` cancels |
| Dashboard | `GET /dashboard/stats` | Live counts |

**Status codes:** `200` OK, `201` Created, `204` Deleted, `400` validation error (with `fieldErrors`),
`404` not found, `409` business-rule violation. Error body:

```json
{ "timestamp": "...", "status": 409, "error": "Conflict",
  "message": "Copy ACC-0001 is not available (current status: ISSUED)",
  "path": "/api/loans", "fieldErrors": null }
```

## 6. Business rules

| Rule | Where enforced |
|---|---|
| Issue only an AVAILABLE copy to an ACTIVE member | `LoanService.issue` |
| No two open loans for one copy | `LoanService` + DB unique key on generated column `active_copy_id` |
| Return sets copy to AVAILABLE, or MAINTENANCE if damaged | `LoanService.returnLoan` |
| No duplicate ACTIVE reservation for the same member and title | `ReservationService` + DB unique key `active_key` |
| Only ACTIVE members can reserve | `ReservationService.create` |
| Issuing to a member who reserved the title marks the reservation FULFILLED | `LoanService.issue` |
| ACTIVE loans past due become OVERDUE; old reservations become EXPIRED | Refreshed on each loan/reservation/dashboard read |
| ISSUED status changes only through issue/return | `BookCopyService` |
| Records with history are not deleted (deactivate / mark LOST instead) | Book, Member, BookCopy, Loan services |

## 7. Frontend pages

| Route | Page |
|---|---|
| `/` | Dashboard: live stats, overdue loans, active reservations |
| `/books`, `/books/new`, `/books/:id`, `/books/:id/edit` | Catalogue search, add/edit, detail (copies + reservation history) |
| `/members`, `/members/new`, `/members/:id`, `/members/:id/edit` | Member list, registration, profile (status, loan and reservation history) |
| `/copies`, `/copies/new`, `/copies/:id/edit` | Copy inventory |
| `/issue` | Issue Book |
| `/return` | Return Book (damaged option, renew) |
| `/loans`, `/overdue` | All loans / overdue loans |
| `/reservations`, `/reservations/new` | Reservation list (issue / cancel / delete) and create |

## 8. Testing

- **Backend unit tests:** `cd backend && ./mvnw test` (5 tests on `LoanService` rules)
- **Postman:** import `postman/library-api-collection.json` and run the whole collection with the Runner.
  Run it on freshly loaded sample data: it creates records with fixed ISBN/accession numbers.
- **Manual UI scenarios:** see [docs/PHASES.md](docs/PHASES.md) → Phase 8.

## 9. Scope

Excluded as per the assignment: e-book hosting, fine payment, RFID, and authentication/security.
