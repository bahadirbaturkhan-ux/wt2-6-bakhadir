# Travel Planner A1

Variant 6 · Бахадыр Батырхан · Student ID 252227

Requires Node.js 24 LTS and npm. Run `npm install`, `npm test`, then `npm start`; open http://localhost:3000. Set `PORT` to change the default port. No runtime dependencies are used.

| Method | Path | Purpose |
|---|---|---|
| GET | / | Form |
| GET | /style.css | Styles |
| POST | /calculate | Form calculation |
| GET | /api/calculate | Query: distance, consumption, fuelPrice, passengers, tolls |
| GET | /api/history?limit=20 | Newest records, limit 1–100 |
| DELETE | /api/history | Clear history |
| GET | /history | Last 10 calculations |
| GET | /api/history.csv | CSV download |
| GET | /about | Student and variant |

Fuel = distance × consumption / 100. One-way cost = fuel × price + tolls. Per-person cost divides the one-way cost by passengers. Return cost assumes the same distance, consumption, price and tolls in both directions. Currency and litres are rounded only for output. The variant card specifies no cost categories, so the label describes the one-way estimate rather than inventing a threshold.

## Decisions

The calculator is pure so it can be tested without HTTP or files. Server-side validation is independent of browser validation. A promise queue serializes history operations within one server process to avoid lost concurrent writes. History is local JSON; this design is not intended for multiple server processes. The limits in the form are practical assumptions because the variant card does not specify ranges.

## Screenshots

### Calculator form

![Calculator form](screenshots/form.png)

### Calculation result

![Calculation result](screenshots/result.png)

### Server validation error

![HTTP 400 validation response in Postman](screenshots/validation-400.png)

The screenshot shows the server's HTML response and HTTP 400 in Postman. Postman's preview does not load the page's external stylesheet.

### API response in Postman

![API response in Postman](screenshots/postman.png)

## Submission checklist

- The sample history record identifies the student. Screenshots show the form, result, validation response and API response.
- Develop on branch `a1`, make at least six meaningful commits over several days, open a pull request to `main`, merge it, and tag the merge commit `a1-final`.
- Upload the repository link, tag, and ZIP without `node_modules` to the LMS. Attend the defense and be ready to explain and modify the code.
- Update AI_USAGE.md truthfully with what you personally reviewed or changed. Do not claim work you did not do.
