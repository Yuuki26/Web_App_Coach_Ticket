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
- Use `serve` as above. It reads `serve.json`, which lets an address such as `/search` be opened or
  refreshed directly. VS Code Live Server does not, so refreshing any page but the home page gives a 404.
  Restart `serve` after changing `serve.json`.
- For email verification links set `APP_PUBLIC_URL=http://localhost:3000` in the backend's `.env`.
- The page calls `http://<same host>:8081/api/v1`. To use another address, set `window.HCOACH_API_BASE`
  before `js/core/api.js` loads, and add this site's address to the backend's `CORS_ORIGINS`.

## Addresses

| Address | Screen |
|---|---|
| `/` | Home |
| `/search?from=Ho+Chi+Minh+City&to=Lam+Dong&date=2026-12-20` | Search results |
| `/seats?trip=<id>` | Seat map |
| `/passenger?trip=<id>&seats=4A,4B` | Passenger details |
| `/payment?trip=<id>&seats=4A,4B` | Payment (returns to details if they are not filled in) |
| `/confirmation?code=<booking code>` | Ticket, on the device or account that booked it |
| `/my-trips`, `/my-trips?tab=cancelled` | My Trips |
| `/account` | My account |
| `/manage/trips`, `/manage/routes`, ... | Management, one address per tab |
| `/about`, `/help`, `/terms`, ... `/blog/<post>` | Information pages |

To add an address, update `js/router.js` and `serve.json`.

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
js/actions.js     Event handling
js/main.js        Rendering and start-up
js/router.js      One address per screen: refresh, Back and shared links
js/vendor/        qrcode-generator 2.0.4 (MIT, Kazuhiko Arase)
serve.json        Tells the static server which addresses belong to the page
```

Scripts are plain files, not modules, so the order of the `<script>` tags in `index.html` matters.
