# Project report draft

Copy this content into the prescribed Sai University report template. Check the template's headings and order, and add your own screenshots.

## 1. Objectives
- Build a responsive, database-driven portal for reporting lost and found items on campus.
- Let users search and filter listings, submit claims and track their status.
- Provide secure authentication, role-based authorization and an admin dashboard with statistics.
- Practise REST API design, MongoDB CRUD, ES6+ JavaScript and API testing with Postman.

## 2. System design
- **Architecture:** three layers. Browser (HTML/CSS/JS modules) calls the REST API (Express) which reads and writes MongoDB through Mongoose.
- **Roles:** guest (browse and search), user (report, claim, dashboard), admin (manage everything, statistics).
- **Flow:** user logs in, receives a JWT, the frontend sends it in the Authorization header, middleware verifies it on protected routes.
- Add: architecture diagram, use-case diagram, ER diagram (draw these yourself, e.g. in draw.io).

## 3. Database design
| Collection | Fields |
|---|---|
| users | name, email (unique), password (bcrypt hash), role |
| items | title, type (lost/found), category, description, location, date, image, status (open/claimed/resolved), owner (ref users) |
| claims | item (ref items), claimant (ref users), message, status (pending/approved/rejected) |

Relationships: one user has many items; one item has many claims; one user has many claims.

## 4. Implementation
Describe, with short code snippets and screenshots: authentication (bcrypt + JWT), middleware (`protect`, `adminOnly`, error handler, upload), item CRUD with search and filters, claim approve/reject logic (approving a claim marks the item claimed and rejects other pending claims), dashboards, and the custom feature.

**Custom feature:** date sorting (`sort=newest|oldest`) and duplicate-item alert (`/api/items/check-duplicate` warns while reporting if similar open listings exist).

## 5. Testing
Table of the 15 Postman test cases (name, method, URL, expected status, result) and screenshots of the collection runner showing all tests passed.

## 6. Deployment
Platform (Render + MongoDB Atlas), steps followed, live URL, screenshot of the live site.

## 7. Results
Screenshots: home, search results, register/login, report form with duplicate alert, item detail and claim, user dashboard, admin dashboard.

## 8. Conclusion
What was achieved, limitations (free-tier image storage, no email notifications), future work (notifications, chat between finder and owner, image recognition for matching).

## 9. References
Express.js docs, Mongoose docs, MongoDB Atlas docs, MDN Web Docs, Postman docs, JWT introduction at jwt.io.

## 10. AI-use disclosure
State exactly how AI was used (project scaffold and code generation with Claude), and that you reviewed, tested and understood the code.
