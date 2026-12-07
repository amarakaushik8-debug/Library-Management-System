# Backend: Spring Boot 4 + MySQL

```bash
# 1. create tables (once)
mysql -u root -p < ../database/schema.sql
mysql -u root -p library_db < ../database/sample-data.sql

# 2. run (set DB_PASSWORD if your MySQL root user has a password)
export DB_PASSWORD=yourpassword        # Windows: set DB_PASSWORD=yourpassword
./mvnw spring-boot:run                 # Windows: mvnw.cmd spring-boot:run

# 3. unit tests
./mvnw test
```

Layers: `controller` (REST endpoints) → `service` (business rules, transactions) → `repository`
(Spring Data JPA) → MySQL. `model` holds the 5 JPA entities and status enums. `dto` holds request bodies.
`exception` holds the global JSON error handler.
