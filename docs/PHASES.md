# Phase-by-Phase Development Guide

Each phase lists its objective, files, commands, how to test it, expected output, common errors and a checklist.
All paths are relative to `library-management-system/`.

---

## Phase 1: Database design and ER diagram

**Objective:** Design 5 InnoDB tables with keys and constraints.
**Prerequisites:** MySQL 8+ running; MySQL Workbench (optional).

| File | Purpose |
|---|---|
| `database/schema.sql` | Creates `library_db` and the tables `books`, `members`, `book_copies`, `loans`, `reservations` |
| `database/sample-data.sql` | 5 books, 4 members (ACTIVE / SUSPENDED / INACTIVE), 7 copies, 3 loans (active, overdue, returned), 1 reservation |
| `docs/er-diagram.md` | Mermaid ER diagram, cardinalities and optional fields |

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p library_db < database/sample-data.sql
mysql -u root -p library_db -e "SHOW TABLES; SELECT COUNT(*) FROM books;"
```

**Test:** try to insert a second open loan for copy 1. It must fail:
```sql
INSERT INTO loans (loan_number,copy_id,member_id,issue_date,due_date,loan_status)
VALUES ('X1',1,2,CURDATE(),CURDATE(),'ACTIVE');
-- ERROR 1062: Duplicate entry '1' for key 'loans.uk_loans_active_copy'
```

**Key design decisions**
- Author is the `author_name` column (indexed for search). There is no Author table.
- Statuses are `VARCHAR` + Java enums, which is easier to extend than MySQL `ENUM`.
- The generated columns `active_copy_id` and `active_key` give MySQL a "partial unique index", so the
  one-open-loan-per-copy and one-active-reservation-per-member-per-title rules hold even if the API is bypassed.

**Common errors:** `ERROR 1045 Access denied` means a wrong password (use `-p`). `ERROR 3819 Check constraint`
means a due date is before the issue date.

- [x] 5 tables, InnoDB, PK auto-increment, FKs, UNIQUE, NOT NULL, CHECK
- [x] ER diagram with 1-to-many and optional relationships

---

## Phase 2: Spring Boot setup and MySQL connectivity

**Objective:** Spring Boot project that connects to MySQL and validates the schema.
**Prerequisites:** JDK 21+. Maven is not needed because the `mvnw` wrapper is included.

| File | Purpose |
|---|---|
| `backend/pom.xml` | Spring Boot 4.2 parent; starters: webmvc, data-jpa, validation; mysql-connector-j |
| `backend/src/main/resources/application.properties` | JDBC URL, credentials from env vars, `ddl-auto=validate` |
| `backend/.../LibraryManagementApplication.java` | `main()` entry point |
| `backend/.../config/CorsConfig.java` | Allows Angular (`localhost:4200`) to call `/api/**` |

```bash
cd backend
export DB_PASSWORD=yourpassword      # skip if root has no password
./mvnw spring-boot:run
```

**Expected output:** `Started LibraryManagementApplication in ~4 seconds`.

**Common errors**
| Error | Fix |
|---|---|
| `Access denied for user 'root'@'localhost'` | Set `DB_USERNAME` / `DB_PASSWORD` env vars |
| `Unknown database 'library_db'` | Run `schema.sql` first |
| `Schema-validation: missing table [...]` | Re-run `schema.sql` (entities and tables must match) |
| `Port 8080 already in use` | Stop the other process or set `server.port=8081` (and update the Angular `environment.ts`) |
| `Communications link failure` | MySQL is not running (`brew services start mysql` / Windows Services → MySQL) |

- [x] App starts and connects to MySQL
- [x] No password stored in source code

---

## Phase 3: Backend CRUD APIs for all five entities

**Objective:** Full GET / GET by id / POST / PUT / DELETE for each entity with validation and JSON errors.

| Package | Files | Purpose |
|---|---|---|
| `model` | `Book`, `Member`, `BookCopy`, `Loan`, `Reservation` + 4 status enums | JPA entities mapped to the tables. Book and Member carry Bean Validation annotations |
| `dto` | `BookCopyRequest`, `LoanRequest`, `LoanUpdateRequest`, `ReturnRequest`, `ReservationRequest`, `ReservationUpdateRequest`, `DashboardStats` | Request bodies that use ids (`bookId`, `memberId`, ...) instead of nested objects |
| `repository` | 5 interfaces | Spring Data JPA, with JPQL search queries using optional filters |
| `service` | 5 services + `DashboardService` | Uniqueness checks and delete rules, all `@Transactional` |
| `controller` | 5 controllers + `DashboardController` | REST endpoints, `@Valid`, 201/204 status codes |
| `exception` | `ResourceNotFoundException` (404), `BusinessRuleException` (409), `GlobalExceptionHandler` | One JSON error format, including `fieldErrors` for 400 |

**Test (curl or Postman):**
```bash
curl -s localhost:8080/api/books
curl -s -X POST localhost:8080/api/books -H 'Content-Type: application/json' \
  -d '{"isbn":"9781617294945","title":"Spring in Action","authorName":"Craig Walls"}'
curl -s localhost:8080/api/books/9999       # -> 404 JSON
curl -s -X POST localhost:8080/api/members -H 'Content-Type: application/json' -d '{"email":"bad"}'  # -> 400 with fieldErrors
```

**Delete rules** (history is preserved):
- Book: only if it has no copies and no reservations.
- Member: only if it has no loans or reservations. Otherwise set status to INACTIVE.
- BookCopy: only if it has no loans. Otherwise mark it LOST.
- Loan: only if RETURNED.
- Reservation: always.

- [x] CRUD for all 5 resources
- [x] 200 / 201 / 204 / 400 / 404 / 409 with JSON bodies

---

## Phase 4: Business logic

**Objective:** Issue, return, damaged copies, reservations and overdue tracking.

| Rule | Implementation |
|---|---|
| Issue only an AVAILABLE copy to an ACTIVE member | `LoanService.issue()` checks member status, copy status and open loans, then sets the copy to ISSUED and the due date (default +14 days) |
| Prevent multiple active loans for a copy | Service check + DB unique key |
| Return / damaged | `LoanService.returnLoan()` sets the return date and RETURNED status. The copy becomes AVAILABLE, or MAINTENANCE if `damaged=true` |
| Reservations | `ReservationService.create()`: member must be ACTIVE, no duplicate ACTIVE reservation, expiry default +7 days |
| Reservation fulfilment | Issuing a title to a member with an ACTIVE reservation sets it to FULFILLED |
| Overdue | `LoanRepository.markOverdue()` updates ACTIVE loans past their due date to OVERDUE before every loan or dashboard read, so the data is always current without a scheduler |
| History | `GET /api/loans?memberId=`, `GET /api/reservations?memberId=` / `?bookId=` |

```bash
cd backend && ./mvnw test     # LoanServiceTest: 5 tests
```
**Expected output:** `Tests run: 5, Failures: 0, Errors: 0`.

- [x] Issue / return / damaged / renew
- [x] Duplicate reservation rejected
- [x] Overdue loans listed at `/api/loans/overdue`

---

## Phase 5: Angular setup and UI design system

**Objective:** Angular project, routing, HttpClient, global styles and reusable components.
**Prerequisites:** Node.js 20.19+ or 22+.

```bash
# how the project was created (already done):
npx @angular/cli@22 new frontend --style=css --routing --ssr=false --skip-tests --file-name-style-guide=2016
cd frontend && npm install bootstrap@5
# run:
npm start      # http://localhost:4200
```

| File | Purpose |
|---|---|
| `src/app/app.config.ts` | Registers the router (with route-param → input binding) and HttpClient with the error interceptor |
| `src/app/app.routes.ts` | All page routes |
| `src/app/app.component.*` | Shell: navbar + sidebar + `<router-outlet>` + global dialog/toasts |
| `src/styles.css` | Design system: colours, sidebar, cards, stat cards, tables (on top of Bootstrap CSS) |
| `src/environments/environment.ts` | `apiUrl = http://localhost:8080/api` |
| `core/models/library.models.ts` | Interfaces matching the backend JSON |
| `core/services/*.service.ts` | Typed HttpClient calls (GET/POST/PUT/PATCH/DELETE) per entity |
| `core/interceptors/error.interceptor.ts` | Converts HTTP errors to `ApiError` with the backend message |
| `core/services/confirm.service.ts`, `toast.service.ts` | Confirmation dialog and notifications (signal-based) |
| `shared/components/data-table` | Reusable table with loading/empty states, status badges and an actions slot |
| `shared/components/status-badge`, `confirm-dialog`, `toast`, `navbar`, `sidebar` | Reusable UI pieces |
| `shared/validators/library.validators.ts` | ISBN/phone/date validators and field-level error messages |

The app is zoneless (Angular 22 default), so all component state lives in **signals**.

- [x] Responsive layout (sidebar collapses under 992px)
- [x] No Bootstrap JavaScript; dialogs are Angular components

---

## Phase 6: Frontend pages

| Page | Component(s) |
|---|---|
| Dashboard | `features/dashboard` |
| Book catalogue (search / add / edit / detail) | `features/books/book-list`, `book-form`, `book-detail` |
| Member management (list / register / profile + status + history) | `features/members/member-list`, `member-form`, `member-detail` |
| Book copies | `features/book-copies/book-copy-list`, `book-copy-form` |
| Issue books | `features/loans/issue-book` |
| Return books (damaged, renew) | `features/loans/return-book` |
| All loans / overdue loans | `features/loans/loan-list` (route data `overdue: true`) |
| Reservations | `features/reservations/reservation-list`, `reservation-form` |

Every form is a **reactive form** with required, length, pattern (ISBN, phone), numeric (year) and date
(not future / not past) validation and messages per field. Backend 400 field errors are shown on the matching fields.

---

## Phase 7: Frontend-backend integration

- All data comes from the Spring Boot API. There is no mock data or JSON Server.
- CORS: `CorsConfig` allows `http://localhost:4200`.
- Errors: when the backend is down, every page shows *"Cannot reach the server. Is the Spring Boot backend running on port 8080?"*.
- Rejections (409) are shown as red toasts or alerts with the backend's message.

**Check in browser DevTools → Network:** e.g. issuing a book sends `POST http://localhost:8080/api/loans` → `201`.

---

## Phase 8: Testing and debugging

### Required assignment scenarios

| # | Steps (UI) | Expected result |
|---|---|---|
| 1 | Books → Add Book → save; on the detail page click **+ Add Copy** twice; Members → Register | Book detail shows 2 copies, both AVAILABLE; member profile opens |
| 2 | Issue Book → select member + copy → Issue | Success card shows copy status **ISSUED**; Copies page shows ISSUED |
| 3 | Issue Book again | The issued copy is no longer listed. Postman `POST /loans` with the same copy → **409** "is not available" |
| 4 | Return Book → Return → Confirm | Toast "Copy is now AVAILABLE"; book detail shows the copy AVAILABLE |
| 5 | Reservations → New → select book + member → Create | Appears in Reservations, in the member profile (Reservation History) and on the book detail page |
| 6 | Create the same reservation again | Rejected: "already has an active reservation" |
| 7 | Return with "damaged" ticked and notes | Copy becomes MAINTENANCE with the notes |
| 8 | Issue to a SUSPENDED member via Postman (member 3) | **409** "Only ACTIVE members can borrow books" |
| 9 | Overdue Loans page | Shows `LN-SAMPLE-0002` with days overdue |

### Test results table (from the verification run)

| Test case | Steps / input | Expected result | Actual result |
|---|---|---|---|
| Create/read | Create a book via the form, open list/detail | Record persists and is displayed | Pass |
| Update | Edit book/member, refresh | Updated value persists after refresh | Pass |
| Delete/status | Delete a book that has copies; deactivate a member | 409 with message; status changes | Pass |
| Validation | Submit empty forms / bad ISBN / bad email | Field-level messages, 400 from the API | Pass |
| Issue | Issue an available copy | Copy ISSUED, loan ACTIVE | Pass |
| Double issue | Issue the same copy again | 409 rejected | Pass |
| Return | Return the loan | Copy AVAILABLE, loan RETURNED | Pass |
| Damaged return | Return with damaged=true | Copy MAINTENANCE | Pass |
| Reservation | Create, then duplicate | 201, then 409 | Pass |
| Overdue | Loan with past due date | Marked OVERDUE automatically | Pass |
| Persistence | Restart the backend, reload the UI | Data still present (MySQL) | Pass |

---

## Phase 9: Postman collection, screenshots and documentation

**Postman:** Import `postman/library-api-collection.json` → *Run collection*. It has 43 requests in 7 folders,
each with a status-code test. Variables (`bookId`, `copyId`, ...) are saved automatically between requests.
Reload the sample data before re-running, because the collection uses fixed ISBN/accession numbers:
```bash
mysql -u root -p < database/schema.sql && mysql -u root -p library_db < database/sample-data.sql
```

**Screenshots to capture** (save in `docs/screenshots/`):
1. Project setup: VS Code explorer showing `backend/` and `frontend/` folders, `pom.xml`, `angular.json`
2. Dashboard with sidebar navigation
3. Create: Add Book form filled in → the saved book's detail page
4. Read: Book Catalogue with a search term → a book detail page
5. Update: Edit Member form → profile showing the new value after refresh
6. Delete/status: confirmation dialog → member deactivated / book delete rejected message
7. Postman: a GET, POST, PUT and DELETE (or PATCH status) with responses

**ER diagram PNG:** open `docs/er-diagram.md`, paste the Mermaid block into https://mermaid.live → export PNG → `docs/er-diagram.png`.

---

## Phase 10: Final audit against the assignment

| Requirement | Status |
|---|---|
| Exactly 5 entities; author as text in Book | ✅ |
| CRUD for all 5 (GET, GET id, POST, PUT, DELETE) | ✅ |
| Member registration and status management | ✅ form + PATCH status + profile buttons |
| Catalogue and copy-level inventory | ✅ |
| Issue only AVAILABLE copy to ACTIVE member | ✅ service + UI filtering |
| Prevent multiple active loans per copy | ✅ service + DB unique key |
| Returns and damaged copies (→ MAINTENANCE) | ✅ |
| Reservations; no duplicate active reservation per member+title | ✅ service + DB unique key |
| Overdue tracking | ✅ auto-marked, dedicated page and dashboard card |
| Member loan & reservation history | ✅ member profile, API filters |
| Dashboard with live DB statistics | ✅ `/api/dashboard/stats` |
| MySQL InnoDB, FKs, UNIQUE, NOT NULL, DATE types | ✅ |
| Angular: router, services, reactive forms, validation, loading, errors, confirm dialogs, reusable components | ✅ |
| Bootstrap/CSS, responsive | ✅ |
| Meaningful status codes + JSON errors | ✅ |
| README, pom.xml, package.json, schema + sample data, API summary, Postman collection | ✅ |
| No secrets committed | ✅ password via env var |
| Screenshots | ⬜ to be captured by the student (list above) |
| Student details table | ⬜ to be filled in the report |
