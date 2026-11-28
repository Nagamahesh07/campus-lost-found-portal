# Deploy in about 20 minutes

1. **MongoDB Atlas:** create a free cluster, add a database user, and under Network Access allow 0.0.0.0/0. Copy the connection string and put your database name in it (e.g. `.../lostfound?retryWrites=true`).
2. **GitHub:** `git init`, `git add .`, `git commit -m "Complete project"`, create a repo, `git remote add origin <url>`, `git push -u origin main`. Check that `.env` is NOT in the repo.
3. **Seed the cloud database once from your laptop:** put the Atlas string in your local `.env`, run `npm run seed`.
4. **Render.com:** New > Web Service > connect your GitHub repo.
   - Build command: `npm install`
   - Start command: `npm start`
   - Environment variables: `MONGO_URI`, `JWT_SECRET`
5. Open the Render URL, log in with the demo accounts, and test every feature on the live site. Take screenshots for the report.
6. Put the URL in README.md and submit it on Google Classroom.
