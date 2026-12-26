# Connect Now — Mini Social Post Application

A full-stack, mobile-first social post web application built with **React.js + Material UI (Vite)**, **Node.js + Express**, and **MongoDB Atlas**. Designed with a clean dark/light theme, instant likes and comments, follow/unfollow, and public/private user profiles using strictly **two MongoDB collections** (`users` and `posts`).

## Live Links
- **Live Frontend (Vercel):** `https://your-vercel-app.vercel.app` *(replace with your deployed Vercel URL)*
- **GitHub Repository:** https://github.com/gauravkal006/mini-social-app

---

## Features
- **Authentication:** Email & password signup/login (`bcryptjs` + 7-day JWT tokens) with a `+` / `×` toggle card and automatic logout on `401`.
- **Create Post:** Share text (up to 2000 chars), an image (up to 1 MB, stored as a base64 data URL in MongoDB), or both.
- **Public & Filtered Feed:**
  - 5 filter tabs: **All Posts**, **Following**, **My Posts**, **Most Liked**, and **Most Commented**.
  - Live search across usernames and post text.
  - Paginated feed (`limit=5` per page) with duplicate `_id` filtering and skeleton loading cards.
- **Likes, Comments & Share:**
  - Atomic `$addToSet` / `$pull` likes with instant optimistic UI updates and a clickable "Liked by" user list.
  - Expandable comments (up to 500 chars) displaying commenter usernames and relative timestamps.
  - Native `navigator.share` with clipboard copy-link fallback.
- **User Profiles (Public & Private):**
  - Click any `@username` or avatar to view `/profile/:username` with Posts, Followers, Following counts, Bio, and a Feed / 3-column Photos grid toggle.
  - Edit bio and switch between **Public** and **Private** account visibility (private accounts hide posts from non-followers).
- **Responsive Mobile-First UI:**
  - Works down to `360px` width with no horizontal scrolling, `44px+` tap targets, `16px` input font size, dark (`#0a0f1f`) and tinted light (`#eef2ff`) theme toggle, floating `+` button, and fixed 4-tab bottom navigation (`Home`, `Search`, `Create`, `Profile`).

---

## Tech Stack
- **Frontend:** React 19, Vite 6, Material UI (`@mui/material`, `@mui/icons-material`), React Router v7, Axios
- **Backend:** Node.js, Express 5, Mongoose 9, Multer (memory storage), `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`
- **Database:** MongoDB Atlas (strictly 2 collections: `users` and `posts`)

---

## Project Structure

```text
mini-social-app/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB Atlas connection
│   ├── controllers/
│   │   ├── authController.js     # Signup & login handlers
│   │   ├── postController.js     # Feed, create, like, comment, delete
│   │   └── userController.js     # Profiles, bio/privacy update, follow
│   ├── middleware/
│   │   ├── auth.js               # JWT auth & optionalAuth middleware
│   │   └── upload.js             # Multer memory storage (images <= 1 MB)
│   ├── models/
│   │   ├── Post.js               # Post & embedded Comment schema
│   │   └── User.js               # User schema (unique username & email)
│   ├── routes/
│   │   ├── auth.js               # /api/auth routes
│   │   ├── posts.js              # /api/posts routes
│   │   └── users.js              # /api/users routes
│   ├── .env.example              # Backend environment template
│   ├── package.json
│   └── server.js                 # Express app entry point
├── frontend/
│   ├── public/
│   │   ├── logo-full.png         # Connect Now full logo
│   │   └── logo-icon.png         # Connect Now square icon / favicon
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js         # Axios instance + auth/401 interceptors
│   │   ├── components/
│   │   │   ├── CreatePostCard.jsx
│   │   │   ├── Navbar.jsx        # Header with logo, theme toggle, avatar
│   │   │   ├── PostCard.jsx      # Post card, likes dialog, comments, share
│   │   │   └── SparkleButton.jsx # Animated sparkle submit button
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # User session & localStorage state
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx      # Login / Sign Up (+ / x toggle card)
│   │   │   ├── FeedPage.jsx      # Feed, search, 5 filter tabs, pagination
│   │   │   └── ProfilePage.jsx   # Profile, bio/privacy, follow, photo grid
│   │   ├── App.jsx               # Theme, routes, FAB, bottom navigation
│   │   ├── index.css             # Overflow guard & heart/sparkle animations
│   │   └── main.jsx
│   ├── .env.example              # Frontend environment template
│   ├── index.html
│   ├── package.json
│   ├── vercel.json               # SPA rewrite rules for Vercel
│   └── vite.config.js
├── .gitignore
├── render.yaml                   # Render Web Service config for backend
└── README.md
```

---

## Database Collections

1. **`users`** (`backend/models/User.js`)
   - `username` (unique, 3–30 chars), `email` (unique, lowercase), `passwordHash` (`select: false`), `bio` (max 160 chars), `isPrivate` (boolean), `followers` (`[String]`), `following` (`[String]`), `timestamps`
2. **`posts`** (`backend/models/Post.js`)
   - `author` (`ObjectId` ref `User`), `username`, `text` (max 2000 chars), `imageUrl` (base64 data URL), `likes` (`[String]` usernames), `comments` (`[{ username, text, createdAt }]`), `timestamps`

---

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check (`{ status: "ok" }`) |
| `POST` | `/api/auth/signup` | Public | Register user, returns JWT & user |
| `POST` | `/api/auth/login` | Public | Login user, returns JWT & user |
| `GET` | `/api/posts` | Optional | Paginated feed (`page`, `limit`, `username`, `followingOnly`) |
| `POST` | `/api/posts` | Required | Create post (`text` and/or `image` file <= 1 MB) |
| `POST` | `/api/posts/:id/like` | Required | Toggle like atomically |
| `POST` | `/api/posts/:id/comments` | Required | Add comment (`text`) |
| `DELETE` | `/api/posts/:id` | Required | Delete own post |
| `GET` | `/api/users` | Public | List recent users |
| `GET` | `/api/users/:username` | Optional | Get user profile & `canViewPosts` flag |
| `PATCH` | `/api/users/me` | Required | Update `bio` and `isPrivate` |
| `POST` | `/api/users/:username/follow` | Required | Follow / unfollow user atomically |

---

## Local Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# Set MONGO_URI, JWT_SECRET, and PORT in backend/.env
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api in frontend/.env
npm install
npm run dev
```

---

## Deployment
- **Database:** MongoDB Atlas (whitelist `0.0.0.0/0` in Network Access).
- **Backend (Render):**
  - Root Directory: `backend`
  - Build Command: `npm install`
  - Start Command: `npm start`
  - Environment Variables: `MONGO_URI`, `JWT_SECRET`
- **Frontend (Vercel):**
  - Root Directory: `frontend`
  - Framework Preset: `Vite`
  - Environment Variable: `VITE_API_URL=https://<your-render-service>.onrender.com/api`

---

## Extending This Project
- **Add a new API endpoint:** Add controller logic in `backend/controllers/`, register the route in `backend/routes/`, and mount any new router in `backend/server.js`.
- **Keep the 2-collection constraint:** Store any new user or post metadata as fields or subdocuments on `User.js` or `Post.js`.
- **Add a new frontend page:** Create a component in `frontend/src/pages/`, add a `<Route>` in `frontend/src/App.jsx`, and call the API through `frontend/src/api/client.js` (which automatically attaches the JWT token and handles `401` redirects).
