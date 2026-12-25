# Travel Planner · Assignment 2

Variant 6 · Бахадыр Батырхан · Student ID 252227

Manage itineraries, dates and budgets in KZT. The road-trip calculator from Assignment 1 is available at `/calculator`. All pages render on the server with EJS.

## Run locally

Use Node.js 22.24 or 24 LTS with npm. From the project directory:

```sh
npm ci
npm test
npm start
```

Open http://localhost:3000. Set `PORT` to change the port. `npm run dev` enables Node's optional watch mode. Tests run one file at a time against temporary data. Express 5 and EJS are the runtime dependencies. Supertest is a development dependency for testing HTTP responses.

## Page routes

| Method | Path | Successful response |
|---|---|---|
| GET | / | 200 · project home |
| GET | /trips | 200 · filterable, paginated catalogue |
| GET | /trips/new | 200 · empty trip form |
| POST | /trips | 303 · redirect to details and creation notice |
| GET | /trips/:id | 200 · details and budget |
| GET | /trips/:id/edit | 200 · prefilled edit form |
| POST | /trips/:id | 303 · redirect to details and update notice |
| POST | /trips/:id/delete | 303 · redirect to catalogue and deletion notice after browser confirmation |
| GET | /calculator | 200 · empty calculator or result from query inputs |
| POST | /calculate | 200 · A1 estimate and history entry |
| GET | /history | 200 · ten most recent estimates by default |
| GET | /about | 200 · student, domain and variant |

## JSON and download routes

| Method | Path | Response |
|---|---|---|
| GET | /api/trips | Array of trips, with the same filters and sorting as the HTML list |
| GET | /api/trips/:id | Trip object or JSON 404 |
| GET | /api/calculate | A1 input, result and calculation timestamp |
| GET | /api/history | Newest estimates first, optional limit 1–100 |
| GET | /api/history.csv | CSV attachment |
| DELETE | /api/history | Clear calculator history, 204 |

Example: `/api/calculate?distance=500&consumption=8&fuelPrice=250&passengers=2&tolls=1000` returns 40 litres, 11,000 KZT one way, 5,500 KZT per passenger and 22,000 KZT round trip. A1 calculation requests append an estimate to history.

## Trip search and pagination

Try `/trips?status=planned&sort=budget&order=desc&limit=3`. Use `q` to search the title, country or status without case sensitivity. Status is one of `planned`, `ongoing` or `done`. Sort by `startDate`, `title`, `country` or `budget`, in `asc` or `desc` order. The default order is departure ascending. Identifiers break ties. Unsupported sort, order and filter values produce 400. Pagination links keep active filters. HTML defaults to six results per page. The API returns all matches unless pagination is requested. Limits range from 1 to 100. A page beyond the last one shows the final page.

## Data and business rules

The repository reads eight initial itineraries from `data/trips.json`. Each has a UUID, ISO country code, departure and return dates, nonnegative budget in KZT, status and creation/update timestamps. The Burabay entry includes the student's name and ID. `TRIPS_FILE` can point to a different initialized JSON array. `HISTORY_FILE` isolates calculator history.

The service rejects a return before departure (400). A same-day trip is valid. A second trip with the same case-insensitive title, country and departure date produces a conflict (409). Editing a trip excludes its own ID from that check. The form shows the field message and preserves the entered values. For one Node process, a queue serializes the uniqueness check and file update. Replacing the JSON file by rename keeps readers from seeing a partial write. A multi-process deployment requires a shared database or equivalent coordination.

## Request flow

`app.js` registers body parsing and static assets, the completion logger, mounted routers, the unmatched-route handler and finally the four-argument error handler. `server.js` opens the listening socket. Express 5 forwards rejected async handlers to error middleware.

For an invalid budget, POST /trips passes through formContext and the shared validator. The validator collects field errors and calls next(err). Express skips the save controller. The central handler returns the form with status 400, entered values and field messages. A valid submission reaches the service, then the repository. A successful write returns 303 so refresh repeats the details GET. Missing resources return 404. Unexpected failures log the stack on the server and show a generic error. HTML and JSON routes share the list and details controllers.

## Screenshots

Filtered catalogue with pagination

![Planned itineraries sorted by budget](screenshots/a2-list.png)

Server-side validation after a return date before departure

![Form with dates preserved and a return-date error](screenshots/a2-validation.png)

Trip details

![Destination, dates and budget](screenshots/a2-details.png)

Unknown page

![HTML 404](screenshots/a2-404.png)

Literal markup in a trip title. EJS escapes user values with `<%=`. Raw output is used only for partial includes.

![Trip title displayed as literal text](screenshots/a2-escaping.png)
