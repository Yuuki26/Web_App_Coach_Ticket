# H Coach – frontend

The website for booking intercity coach and limousine tickets to all 34 provinces and cities of Vietnam.
Plain HTML, CSS and JavaScript: no build step.

## Run

Search, login and booking need the backend, so start [`bus-ticket-booking`](../bus-ticket-booking/README.md)
first (port 8081). Then, in this folder:

```powershell
npx.cmd serve . -l 3000
```

Open http://localhost:3000. Node.js is required (use `npx` on macOS or Linux).

- Do not open `index.html` as a file; the browser would block the calls to the backend.
- VS Code Live Server (port 5500) also works for browsing and booking. For email verification links
  use port 3000 and set `APP_PUBLIC_URL=http://localhost:3000` in the backend's `.env`.
- The page calls `http://<same host>:8081/api/v1`. To use another address, set `window.HCOACH_API_BASE`
  before `js/core/03b-api.js` loads, and add this site's address to the backend's `CORS_ORIGINS`.

## Sample accounts

| Role | Email | Password | Extra menu |
|---|---|---|---|
| Admin | `admin@test.com` | `Admin123!` | **Manage**, including users and the audit log |
| Manager | `manager@test.com` | `Manager123!` | **Manage** |
| Customer | `customer@test.com` | `Customer123!` | My Trips and My account |
| Driver | `driver@test.com` | `Driver123!` | Same as a customer |

Find a sample booking with code `HC-48213` and email `sam@example.com`.

## Features

- Search by departure, destination and date
- Seat map with booked seats
- Passenger details and simulated payment (no money is taken)
- E-ticket with a scannable QR code; **Download** opens the print window, where you can save a PDF
- My Trips: view and cancel bookings
- My account: change name, phone and password
- Manage (manager and admin): trips, bookings, operators, coaches, routes, promo codes
- Admin only: users and audit log
- English and Vietnamese

## Folders

```
index.html        The page; loads all CSS and JavaScript
verify-email/     Target of the link in the verification email
css/              Styles, one file per part of the site
js/data/          Provinces, stations, sample content, Vietnamese translations
js/core/          State, icons, language switching, backend calls
js/components/    Header, city picker, date picker
js/screens/       One file per screen (home, results, seats, payment, account, manage...)
js/16-actions.js  Event handling
js/17-main.js     Rendering and start-up
js/vendor/        qrcode-generator 2.0.4 (MIT, Kazuhiko Arase)
```

Scripts are plain files, not modules, so the order of the `<script>` tags in `index.html` matters.
