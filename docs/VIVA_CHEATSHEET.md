# Viva cheat sheet (read this twice)

**Request flow:** form submit -> `api.js` fetch (adds JWT) -> Express route -> middleware (`protect`) -> validation -> Mongoose model -> MongoDB -> JSON back -> page renders.

**Be ready to explain:**
- Why bcrypt? Passwords are stored as hashes, never plain text. `bcrypt.compare` checks a login.
- What is a JWT? A signed token holding id and role. The server verifies the signature in `middleware/auth.js`. Logout just deletes it on the client.
- Authentication vs authorization? Authentication = who you are (`protect`). Authorization = what you may do (`adminOnly`, owner checks).
- Why `escapeRegex` and `String(req.query.x)`? Stops regex and NoSQL injection.
- Why `esc()` in `ui.js`? Stops XSS when user text is put into `innerHTML`.
- Why can't someone register as admin? `role` is never read from the request body.
- What happens when a claim is approved? Item becomes `claimed`, other pending claims on it become `rejected` (`routes/claims.js`).
- What is `async/await`? Cleaner syntax over Promises; every `fetch` and DB call in this project uses it.
- What are ES modules? `import`/`export` in `public/js/*.js`, loaded with `<script type="module">`.
- Where is the custom feature? `GET /items/check-duplicate` in `routes/items.js` and `report.js`; sorting in `GET /items` and the sort dropdown in `home.js`.

**Likely small modification tasks:** add a new category (change `config/constants.js` and `ui.js`), add a filter, change a validation rule, add a field to the Item schema and the form, change a status label.
