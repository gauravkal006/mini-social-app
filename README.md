# Mini Social Post Application (TaskPlanet-Inspired)

A full-stack mini social post web application built with **React.js + Material UI (Vite)**, **Node.js + Express**, and **MongoDB Atlas** (using only two collections: `users` and `posts`).

## Features
- **Authentication:** Email & password signup/login with `bcryptjs` and 7-day JWT tokens.
- **Create Post:** Post text, an image (up to 1 MB, stored as a base64 data URL in MongoDB), or both.
- **Public Feed:** View all posts from all users newest-first with pagination (`page` & `limit`) and "All Posts" / "My Posts" tabs.
- **Likes & Comments:** Instant UI updates for likes and comments, storing the usernames of everyone who liked or commented.

## Project Structure
- `backend/` — Express REST API, Mongoose models (`User`, `Post`), JWT auth, Multer memory upload
- `frontend/` (or `frontend-web/` before renaming) — React.js + Material UI (Vite) client

## Local Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, and PORT in .env
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```

## Deployment
- **Database:** MongoDB Atlas
- **Backend:** Render (Web Service, root directory `backend`, build `npm install`, start `npm start`)
- **Frontend:** Vercel or Netlify (root directory `frontend`, build `npm run build`, output `dist`, env `VITE_API_URL=https://<your-render-url>/api`)
