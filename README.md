# H Coach – coach ticket booking

A web app for selling intercity coach tickets in Vietnam. Riders search trips, pick seats and book;
staff manage operators, coaches, routes, trips and promo codes.

- **Frontend:** plain HTML, CSS and JavaScript, in [`hcoach/`](hcoach/README.md)
- **Backend:** Spring Boot 4.1 REST API with JWT login and MySQL, in [`bus-ticket-booking/`](bus-ticket-booking/README.md)

## Sample accounts

The backend creates one verified account for each role when it starts.

| Role | Email | Password | What it can do |
|---|---|---|---|
| Admin | `admin@test.com` | `Admin123!` | Everything a manager can, plus users and the audit log |
| Manager | `manager@test.com` | `Manager123!` | Manage trips, operators, coaches, routes and promo codes; view bookings |
| Customer | `customer@test.com` | `Customer123!` | Book, see own trips, edit profile and password |
| Driver | `driver@test.com` | `Driver123!` | Same as a customer (driver features are not built) |

To try **My Trips → Find my booking** without booking first: code `HC-48213`, email `sam@example.com`.

These are public demo logins. Turn them off with `app.seed.demo-users=false` on a real server.
An account that already exists is left as it is, so a password you change stays changed.

## Run the project

### You need

- Java 17 or newer
- MySQL 8, running on `localhost:3306`
- Node.js (only to serve the frontend)

The commands below are for Windows PowerShell. On macOS or Linux use `./mvnw` instead of `.\mvnw.cmd`,
`npx` instead of `npx.cmd`, and `cp` to copy the settings file.

### 1. Set up the backend settings (first time only)

```powershell
cd bus-ticket-booking
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Open `.env` and set:

| Setting | Value |
|---|---|
| `DB_PASSWORD` | Your MySQL password (`DB_USER` is `root` unless you change it) |
| `JWT_SECRET` | Any random text of 32 characters or more |
| `APP_PUBLIC_URL` | `http://localhost:3000`, so email links open the frontend |
| `MAIL_HOST`, `MAIL_USERNAME`, `MAIL_PASSWORD` | Only for real verification emails; leave `MAIL_HOST` empty to print the link in the backend log |

`.env` holds passwords. Git ignores it; do not commit or share it.

### 2. Start the backend

```powershell
cd bus-ticket-booking
.\mvnw.cmd spring-boot:run
```

Wait for the log line that says `Started BusTicketBookingApplication`. The first start takes longer: it downloads libraries,
creates the `hcoach` database and fills it with sample data.

### 3. Start the frontend (in a second terminal)

```powershell
cd hcoach
npx.cmd serve . -l 3000
```

### 4. Open the site

| Address | What it is |
|---|---|
| http://localhost:3000 | The website |
| http://localhost:8081/swagger-ui.html | API documentation |

Do not open `index.html` as a file; the browser would block the calls to the backend.

Stop either program with `Ctrl+C`. After changing backend code, stop the backend and start it again.

### No MySQL?

```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=h2"
```

The data is kept in memory and is lost when the backend stops.

### Run the tests

```powershell
cd bus-ticket-booking
.\mvnw.cmd test
```

## If something goes wrong

| Problem | Fix |
|---|---|
| `Access denied for user` | `DB_PASSWORD` in `.env` is wrong |
| `Communications link failure` | MySQL is not running |
| `Port 8081 was already in use` | A backend is already running; stop it first |
| The site loads but shows no trips, or login fails | The backend is not running on port 8081 |
| Old city names or missing routes | Restart the backend, then press `Ctrl+F5` in the browser |
| No verification email | Check the spam folder. With `MAIL_HOST` empty, copy the link from the `[dev mail]` line in the backend log |
| `npx` is blocked in PowerShell | Type `npx.cmd` instead |

## What is in the project

```
hcoach/                 Website (the current frontend)
bus-ticket-booking/     Backend API
docs/database/          Database schema (hcoach_backend_schema.sql)
docs/BACKEND_PLAN.md    Early plan against the course requirements (its status marks are out of date)
frontend/               Older copy of the website, kept for reference
```

The sample data covers all 34 provinces and cities with 144 routes and 10 made-up operators.
Distances, station positions, times and fares are approximate.

## Limits of this version

- Payment is simulated: no money is taken and card details are not sent anywhere.
- The only email sent is account verification.
- A booking can be cancelled any time before departure; there are no refunds.
- The backend has HCMC city-bus and live-traffic APIs that the current website does not show.
