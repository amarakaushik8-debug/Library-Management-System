# Frontend: Angular 22

```bash
npm install
npm start            # http://localhost:4200  (needs the backend on :8080)
npm run build        # production build -> dist/frontend
```

The API base URL is set in `src/environments/environment.ts`.

| Folder | Purpose |
|---|---|
| `src/app/core/models` | TypeScript interfaces matching the backend JSON |
| `src/app/core/services` | One HttpClient service per entity, plus dashboard, toast and confirm services |
| `src/app/core/interceptors` | `error.interceptor.ts` turns HTTP errors into readable messages |
| `src/app/shared/components` | Reusable navbar, sidebar, data table, status badge, confirmation dialog and toast |
| `src/app/shared/validators` | Form validators and field-error messages |
| `src/app/features/*` | One folder per page group (dashboard, books, members, book-copies, loans, reservations) |
