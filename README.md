# Alkesh Gimbhal — Portfolio Full Stack

Version 1 frontend + Node.js/Express backend + MongoDB Atlas + admin area.

## What is included
- Global portfolio views (one view per visitor cookie per 24 hours)
- Global likes with a one-browser like/unlike cookie
- Contact form stored in MongoDB
- Admin login with JWT cookie
- Admin message list/read/delete APIs and dashboard
- Project CRUD APIs for future dynamic project management
- Health endpoint
- Helmet, CORS and rate limiting
- Render deployment configuration
- MongoDB Atlas-friendly architecture

## Folder structure
```
alkesh-portfolio-fullstack/
├── backend/
│   ├── server.js
│   ├── seed.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── css/style.css
│   └── js/script.js
├── admin/
│   ├── index.html
│   └── admin.js
└── render.yaml
```

## Run locally
1. Install Node.js 20+.
2. Create a MongoDB Atlas free cluster.
3. Copy `backend/.env.example` to `backend/.env`.
4. Put your MongoDB connection string and admin credentials in `.env`.
5. Run:
   `cd backend`
   `npm install`
   `npm run seed`
   `npm start`
6. Open `http://localhost:3000`.
7. Admin: `http://localhost:3000/admin`

## API
- GET `/api/health`
- GET `/api/stats`
- POST `/api/track/view`
- POST `/api/engagement/like`
- GET `/api/projects`
- POST `/api/contact`
- POST `/api/admin/login`
- POST `/api/admin/logout`
- GET `/api/admin/me`
- GET `/api/admin/stats`
- GET `/api/admin/messages`
- PATCH `/api/admin/messages/:id/read`
- DELETE `/api/admin/messages/:id`
- POST `/api/admin/projects`
- PUT `/api/admin/projects/:id`
- DELETE `/api/admin/projects/:id`

## Free deployment architecture
The easiest setup is one Render free Node.js web service serving the frontend and API, plus one MongoDB Atlas Free cluster. This avoids CORS and keeps the portfolio on one URL.

Note: Render free web services spin down after 15 minutes of inactivity, so the first request after idle can be slow. MongoDB Atlas Free clusters are intended for small development/proof-of-concept workloads.
