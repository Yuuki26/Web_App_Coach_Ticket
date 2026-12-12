# H Coach – backend

Spring Boot 4.1 · Java 17+ · Spring Web MVC · Spring Data JPA · Spring Security (JWT) · MySQL ·
Bean Validation · springdoc OpenAPI.

A REST API on port **8081**. The website that uses it is in [`../hcoach`](../hcoach/README.md).

## Run

You need MySQL 8 running on `localhost:3306`. In this folder:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }   # first time only, then edit .env
.\mvnw.cmd spring-boot:run
```

On macOS or Linux use `cp` and `./mvnw`. Run the command from this folder, or `.env` is not read.

The `hcoach` database and its tables are created on the first start. API documentation is at
http://localhost:8081/swagger-ui.html (click **Authorize** and paste an access token).

Port 8081 is used because 8080 is often taken; change `server.port` in `application.properties` if needed.
Opening http://localhost:8081 itself sends you to the website (`APP_PUBLIC_URL`).

### Without MySQL

```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=h2"
```

The database is held in memory: nothing to install, but all data is lost when the app stops.
Its console is at http://localhost:8081/h2-console (JDBC URL `jdbc:h2:mem:busdb`, user `sa`, empty password).

### Tests

```powershell
.\mvnw.cmd test
```

Tests use the in-memory database, so they do not need MySQL.

## Settings

Environment variables, or a `.env` file next to `pom.xml` (copy `.env.example`; git ignores `.env`).

| Variable | Default | Purpose |
|---|---|---|
| `DB_URL` | local `hcoach` database | JDBC URL |
| `DB_USER` | `root` | MySQL user |
| `DB_PASSWORD` | empty | MySQL password |
| `JWT_SECRET` | random per start | Signs login tokens. 32+ characters. **Set it**, or everyone is logged out on restart |
| `APP_PUBLIC_URL` | `http://localhost:3000` | Address of the website: email verification links and `/` on the backend lead there |
| `MAIL_HOST` | empty | SMTP server. Unless host, username and password are all set, the verification link is written to the log (`[dev mail]`) |
| `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | `587`, empty, empty | SMTP login. For Gmail use `smtp.gmail.com` and an app password |
| `CORS_ORIGINS` | ports 3000, 5173, 5500 on localhost | Sites allowed to call the API |
| `TOMTOM_API_KEY` | empty | Server-side TomTom key for live traffic |
| `GOOGLE_MAPS_API_KEY` | empty | Alternative: Google key with the Routes API (used instead of TomTom when both are set) |
| `TRAFFIC_PROVIDER` | `auto` | `auto` (whichever key is set), `tomtom`, `google`, `simulated` or `off` |

## Sample accounts

Created on startup (`app.seed.demo-users=true`), already verified.

| Role | Email | Password | API access |
|---|---|---|---|
| Admin | `admin@test.com` | `Admin123!` | `/api/v1/admin/**` and `/api/v1/manage/**` |
| Manager | `manager@test.com` | `Manager123!` | `/api/v1/manage/**` |
| Customer | `customer@test.com` | `Customer123!` | Own profile and bookings |

Sample booking for the lookup endpoint: `HC-48213` / `sam@example.com`.

## Sample data

`config/DataSeeder.java` adds:

- 144 routes reaching all 34 provinces and cities, from HCMC, Hà Nội and Đà Nẵng plus some direct links,
  each in both directions. Towns that now share a province, such as Đà Lạt and Phan Thiết, keep separate
  routes, told apart by their stations.
- 10 made-up operators (5 in each region) and 4 promo codes.
- 4–7 trips per route per day for the next 14 days (`app.seed.days`), with different operators, coach
  types, journey times and fares. A coach is never on two trips at once.

Station names, distances and map positions are approximate. Prices are in whole **VND**.
On later starts the app adds missing sample routes and trips for days that have none; it does not
change riders' bookings.

| Promo code | Discount |
|---|---|
| `FIRSTRIDE` | 10% |
| `WEEKEND` | 15% on fares of 300.000 ₫ or more; valid for 60 days from when the database is first created |
| `TET2027` | 20%, valid 20 Jan – 20 Feb 2027 |
| `HELLOSAIGON` | Expired (to test the error) |

### Upgrading an older database

- **From before the July 2025 province merger:** nothing to do. `config/ProvinceUpgrade.java` renames the
  routes to the 34 provinces on start and retires the few that now start and end in one province.
  Accounts and bookings are kept.
- **With driver accounts (the role was dropped):** nothing to do. `config/DriverRoleRemoval.java` deletes the
  sample driver on start and turns any other driver into a customer.
- **From before coaches and promo codes existed:** the tables changed, so drop the database once
  (`DROP DATABASE hcoach;`) and start the app. **This deletes all accounts and bookings.**

## Structure

```
src/main/java/com/busbooking
├── model/        Operator, Coach, Route, Trip, Booking, PromoCode, User, UserToken, AuditLog
│                 (+ Auditable base class with created/updated at/by)
├── repository/   Spring Data repositories + Specs (search filters)
├── dto/          Request/response records; PageParams/PageResponse for paged lists; manage/ for staff
├── service/      TripService, BookingService, PricingService, SeatLayout, AuthService, UserService, AuditService
│   └── manage/   Operator, Coach, Route, Trip, PromoCode, Booking and User admin services
├── security/     SecurityConfig (who may call what), JWT config, TokenService
├── controller/   REST endpoints under /api/v1 (manage/ = manager & admin endpoints)
├── exception/    Custom exceptions + JSON error handler
└── config/       CORS, OpenAPI, sample data, demo accounts, province upgrade
```

The database schema is in [`../docs/database/hcoach_backend_schema.sql`](../docs/database/hcoach_backend_schema.sql).

## API

Full, always-current reference: `/swagger-ui.html`. 🔓 = no login needed, 🔒 = needs
`Authorization: Bearer <accessToken>`.

### Accounts

| Method | Path | Purpose |
|---|---|---|
| POST 🔓 | `/api/v1/auth/register` | `{email, password, fullName, phone}` → customer account, verification link sent |
| POST 🔓 | `/api/v1/auth/verify-email` | `{token}` from the link → account active |
| POST 🔓 | `/api/v1/auth/resend-verification` | `{email}` → new link (same answer whether or not the email exists) |
| POST 🔓 | `/api/v1/auth/login` | `{email, password}` → `{accessToken, expiresIn, refreshToken, user}` |
| POST 🔓 | `/api/v1/auth/refresh` | `{refreshToken}` → new token pair; each refresh token works once |
| POST 🔓 | `/api/v1/auth/logout` | `{refreshToken}` → ends that session |
| GET 🔒 | `/api/v1/users/me` | Own profile |
| PATCH 🔒 | `/api/v1/users/me` | `{fullName?, phone?}` |
| PUT 🔒 | `/api/v1/users/me/password` | `{currentPassword, newPassword}` → logs out every device |

Passwords: 8–72 characters with upper- and lower-case letters, a number and a symbol.

### Trips and bookings

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/cities` | Cities for the From / To dropdowns |
| GET | `/api/v1/routes` | Every route: cities, stations, km, timetable duration, cheapest fare, station map positions |
| GET | `/api/v1/routes/popular` | Popular route cards (cheapest fare, duration) |
| GET | `/api/v1/trips/search?from=TP. Hồ Chí Minh&to=Lâm Đồng&date=2026-12-20` | Scheduled trips that day that haven't departed |
| GET | `/api/v1/trips/{id}` | One trip |
| GET | `/api/v1/trips/{id}/seats` | Seat plan and booked seats |
| POST | `/api/v1/bookings/quote` | Price for `{tripId, seats, promoCode}` |
| POST | `/api/v1/bookings` | Book: `{tripId, passengerName, email, phone, seats, promoCode, paymentMethod}`. With a token, saved on the account |
| GET 🔒 | `/api/v1/bookings/mine` | Bookings made while logged in |
| POST | `/api/v1/bookings/lookup` | Find a booking by `{bookingCode, email}` |
| POST | `/api/v1/bookings/cancel` | Cancel a booking by `{bookingCode, email}` |
| GET | `/api/v1/routes/{id}/traffic` | Live traffic on a route (see below) |
| GET | `/api/v1/trips/{id}/traffic` | Traffic on the trip's route, plus an arrival estimate if it leaves within 3 hours |

Search results and popular routes include the route's id (`routeId` / `id`) for the traffic calls.

### Management (🔒 manager or admin)

Every list takes `page` (from 1), `size` (10, 20, 50 or 100) and one or more `sort=field,asc|desc`, and
returns `{content, page, size, totalElements, totalPages, from, to, sort}`; `from`/`to` give
"Showing 21–40 of 156". Each record includes `audit: {createdAt, createdBy, updatedAt, updatedBy}`.
Every change is also written to the audit log.

| Resource | Endpoints | Filters | Rules |
|---|---|---|---|
| Operators | `/api/v1/manage/operators` GET, POST, `/{id}` GET, PUT, DELETE, `/{id}/restore` POST | q, active, minRating, maxRating, createdFrom, createdTo | Unique name; can't remove while it has coaches in service |
| Coaches | `/api/v1/manage/coaches` (same set) | q (plate), operatorId, type, status, minSeats, maxSeats, yearFrom, yearTo | Plate like `51B-123.45`, unique; 3–12 rows; with upcoming trips can't be retired, resized, moved or sent to maintenance |
| Routes | `/api/v1/manage/routes` (same set) | q, origin, destination, active, popular, minPrice, maxPrice, maxDurationMinutes | Different cities; unique cities and stations; with upcoming trips can't be removed or change cities |
| Trips | `/api/v1/manage/trips` GET, POST, `/{id}` GET, PUT, DELETE (`?reason=`) | routeId, origin, destination, operatorId, coachId, coachType, status, departureFrom/To, minPrice, maxPrice | Future departure; arrival 10 min–48 h later; coach not on an overlapping trip; route fixed once seats are sold; a new coach must have every sold seat; DELETE cancels the trip **and all its bookings** |
| Promo codes | `/api/v1/manage/promo-codes` (same set as operators) | q, active, validOn, minDiscount, maxDiscount | validTo ≥ validFrom; used codes can't be renamed; limit ≥ uses |
| Bookings | `/api/v1/manage/bookings` GET, `/{code}` GET | q, status, tripId, routeId, operatorId, departureFrom/To, createdFrom/To | Read-only |

DELETE on operators, coaches, routes and promo codes is a **soft delete** (the record is kept and can be
restored), so past bookings never lose their history.

### Admin (🔒 admin only)

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/admin/users` | Filters: q, role, status, createdFrom, createdTo |
| POST | `/api/v1/admin/users` | Create an active, verified account with any role |
| GET | `/api/v1/admin/users/{id}` | One user |
| PATCH | `/api/v1/admin/users/{id}/role` | `{role}`; logs the user out |
| POST | `/api/v1/admin/users/{id}/deactivate` · `/reactivate` | Soft delete / undo; deactivating logs the user out |
| GET | `/api/v1/admin/audit-logs` | Who changed what. Filters: entityType, entityId, actor, action, from, to |

An admin can't change their own role or deactivate themselves, and the last active admin is protected.

### Live traffic (TomTom or Google Maps)

The current website does not show this yet; it is available through the API.

`GET /api/v1/routes/{id}/traffic` asks **TomTom's Routing API** (or Google's Routes API, if that key is
set instead) how long the drive between the route's two stations takes right now:

```json
{"routeId":1,"origin":"TP. Hồ Chí Minh","destination":"Lâm Đồng","source":"TOMTOM",
 "scheduledMinutes":420,"typicalMinutes":395,"currentMinutes":452,"delayMinutes":57,"level":"MODERATE",
 "distanceKm":305.4,"encodedPolyline":"...","speedIntervals":[],"checkedAt":"2026-11-23T17:05:12",
 "stale":false,"note":null}
```

- `level`: `LIGHT` (under 10 % slower than an empty road), `MODERATE` (10–30 %), `HEAVY` (30 % or more).
- `encodedPolyline` is the road path in Google's encoded-polyline format (whichever provider answered),
  for drawing on a map. `speedIntervals` split that line into `NORMAL` / `SLOW` / `TRAFFIC_JAM`
  stretches (always with TomTom; with Google only when `app.traffic.speed-intervals=true`).
- Stations are sent by map position (`originLat/Lng`, `destinationLat/Lng` on the route; the sample
  positions are approximate and can be corrected with `PUT /api/v1/manage/routes/{id}`).
- **Cost control.** One answer per route is reused for 5 minutes (`app.traffic.cache-ttl`), and at most
  160 requests a day are sent (`app.traffic.daily-limit`). Past the limit, or if the provider fails, the
  last answer is returned with `"stale": true`; with no earlier answer the call fails with
  `503 TRAFFIC_UNAVAILABLE`. The daily count restarts with the app.
- **Without a key** the feature is off (503), except in the h2 mode, which returns made-up numbers marked
  `"source":"SIMULATED"`. `TRAFFIC_PROVIDER=simulated` does the same anywhere.
- Managers can check the setup and today's usage at `GET /api/v1/manage/traffic/status`.

To get a TomTom key, sign up at developer.tomtom.com and put `TOMTOM_API_KEY=...` in `.env`.
Keep it on the server only.

### City buses (Ho Chi Minh City)

The current website does not show these yet; they are available through the API.

169 HCMC bus lines (315 directions, about 5,900 stops) with road paths, stops, hours, frequency and
fares, from **OpenStreetMap** (data © OpenStreetMap contributors, ODbL; show that credit wherever the
data appears). Loaded on first start from `src/main/resources/citybus/hcmc-bus-osm.json`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/city-buses?q=` | Lines in number order. `q` matches line number, name, terminals or **any stop name**, with or without accents |
| GET | `/api/v1/city-buses/{id}` | One line: each direction's path, length and stops in order |
| GET | `/api/v1/city-buses/stops/near?lat=&lng=&radius=500` | Stops near a point, nearest first (radius up to 2,000 m) |
| POST 🔒 admin | `/api/v1/admin/city-buses/import` | Re-download from OpenStreetMap's Overpass API |
| POST 🔒 admin | `/api/v1/admin/city-buses/import-file` | Import a saved Overpass answer sent as the body |
| GET 🔒 admin | `/api/v1/admin/city-buses/snapshot` | Current data in the bundled-file format |

Opening hours, frequency and fare are OpenStreetMap's values and can be missing for some lines.

### Errors

Every error is RFC 7807 JSON with a machine-readable `code`; validation errors also list each field:

```json
{"status":400,"title":"Bad Request","detail":"Some fields are not valid","code":"VALIDATION_FAILED",
 "errors":[{"field":"password","message":"must be 8-72 characters and include ..."}]}
```

Codes: `VALIDATION_FAILED`, `BAD_REQUEST`, `INVALID_TOKEN`, `WRONG_PASSWORD` (400) · `UNAUTHORIZED`,
`INVALID_CREDENTIALS`, `REFRESH_TOKEN_INVALID` (401) · `FORBIDDEN`, `EMAIL_NOT_VERIFIED`, `ACCOUNT_DISABLED` (403) ·
`NOT_FOUND` (404) · `CONFLICT`, `EMAIL_TAKEN`, `SEAT_TAKEN`, `TRIP_DEPARTED`, `TRIP_CANCELLED`, `IN_USE`,
`DUPLICATE`, `SCHEDULE_CONFLICT`, `BOOKING_RULE_VIOLATED` (409) ·
`INTERNAL_ERROR` (500) · `TRAFFIC_UNAVAILABLE`, `EXTERNAL_SERVICE_UNAVAILABLE` (503).

## Rules the backend enforces

- **Login** uses a 15-minute JWT access token (HS256) and a 7-day refresh token. Refresh tokens are
  single-use; replaying an old one revokes all of that user's sessions. Only SHA-256 hashes of refresh and
  verification tokens are stored. Passwords are hashed with BCrypt (cost 12).
- **Roles**: Customer, Manager, Admin. New sign-ups are customers.
- **Security headers**: Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy.
  CSRF tokens are not needed because the token travels in a header, not a cookie.
- **Price** is calculated on the server in whole VND: seat price, +30.000 ₫ for rows 1–2, promo
  discount, then 8% VAT.
- **Promo codes** can have start/end dates, a usage limit and a minimum fare. The code's row is locked
  while booking so a limited code can't be over-used.
- **Seats** are rows of A–D; the number of rows comes from the coach (3–12). A seat can't be booked twice;
  the trip row is locked while booking. At most 6 seats per booking. Cancelled trips can't be booked.
- **Bookings** can only be viewed or cancelled with both the booking code and the matching email.
- **Status** is Upcoming, Completed or Cancelled; Completed means the departure time has passed.

## Not built yet

- Real payment: a booking is confirmed without charging.
- Booking confirmation and reminder emails.
- A cancellation deadline (such as 24 hours before departure) and refunds.
- Booking holds that expire, dynamic pricing and a trip status workflow (boarding → departed → arrived).
