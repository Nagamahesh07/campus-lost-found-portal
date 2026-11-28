# Campus Lost and Found Portal

Individual project for **Web Technology and Internet Programming**, Sai University (B.Tech CS, 2026-27).
A full-stack, database-driven web app where students report lost or found items, search listings, submit claims and track recovery.

## Features
- Home page with recent items, keyword search, filters (category, location, type) and date sorting
- Registration, login, logout, JWT-protected routes, role-based access (user / admin)
- Lost and found report form (name, category, description, location, date, optional image) with client and server validation
- Claim management: submit, approve, reject, status tracking
- User dashboard (my listings, claims I made, claims on my listings)
- Admin dashboard (statistics, category chart, manage all listings and claims)
- **Custom feature:** date sorting and a duplicate / possible-match alert on the report form

## Tech stack
HTML5, CSS3, JavaScript ES6+ (modules, Fetch API, async/await) | Node.js + Express.js | MongoDB (Mongoose) | Postman | Git/GitHub

## Run locally
```bash
npm install
cp .env.example .env        # then fill in MONGO_URI and JWT_SECRET
npm run seed                # inserts 12 sample items and 3 demo users
npm run dev                 # http://localhost:5000
```

## Demo accounts (created by the seed script)
| Role | Email | Password |
|---|---|---|
| Admin | admin@campus.com | admin123 |
| Student | user@campus.com | user123 |
| Student | student2@campus.com | user123 |

## API overview
| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Public |
| GET | /api/items (search, category, location, type, sort, limit) | Public |
| GET | /api/items/:id, /api/items/check-duplicate | Public |
| POST | /api/items | Logged in |
| GET | /api/items/mine | Logged in |
| PUT / DELETE | /api/items/:id | Owner or admin |
| POST | /api/claims | Logged in |
| GET | /api/claims/mine, /api/claims/received | Logged in |
| PUT | /api/claims/:id/status | Item owner or admin |
| GET | /api/admin/stats, /api/admin/claims | Admin only |

## Security measures
bcrypt password hashing, JWT authentication, role checks in middleware, input validation (express-validator),
query sanitising against NoSQL injection and regex injection, HTML escaping on the frontend (XSS), Helmet headers,
image type and size limits, `.env` kept out of Git.

## Testing
Import `postman/LostFound.postman_collection.json` into Postman (15 test cases: success, invalid input, retrieval,
updates, claim submission, unauthorized access). Run `npm run seed` first, then run the collection.

## Deployment
Deployed on Render with MongoDB Atlas. Live URL: **<add your URL here>**
Note: free hosting has temporary disk storage, so uploaded images may disappear after a restart. Seed items have no images.

## AI-use disclosure
<Edit to match your instructor's policy.> AI assistance (Claude by Anthropic) was used to help generate the project
scaffold and code. I reviewed, tested and understand the submitted code and can explain and modify it.
