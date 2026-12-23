# House Rental System (MERN Stack)

A full-stack House Rental System foundation built with **MongoDB**, **Express.js**, **React.js (Vite)**, and **Node.js**.

---

## Technology Stack

- **Frontend:** React.js (Vite), React Router, Axios, Lucide React, HTML5, CSS3
- **Backend:** Node.js, Express.js, Helmet, Morgan, CORS, Multer
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) & `bcryptjs`
- **Configuration:** Environment variables via `dotenv`

---

## Project Structure

```text
house-rental-system/
├── backend/
│   ├── config/          # Environment loader, MongoDB (Mongoose) & CORS config
│   ├── controllers/     # Request handlers (health check ready)
│   ├── middleware/      # JWT auth, Multer uploads, 404 & error handlers
│   ├── models/          # Mongoose schemas (ready for feature models)
│   ├── routes/          # Express API route modules (/api/v1)
│   ├── uploads/         # Local storage for uploaded files
│   ├── app.js           # Express application setup
│   ├── server.js        # HTTP server & graceful shutdown entrypoint
│   ├── .env.example     # Backend environment variable template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/      # Static images, SVGs, and media
│   │   ├── components/  # Reusable UI components
│   │   ├── context/     # React Context providers
│   │   ├── layouts/     # Shared page layouts
│   │   ├── pages/       # Route-level page components
│   │   ├── services/    # Axios API client & service modules
│   │   ├── App.jsx      # Application routes
│   │   ├── main.jsx     # React DOM entry point
│   │   └── index.css    # Global styles and CSS variables
│   ├── index.html
│   ├── vite.config.js   # Vite config & dev proxy
│   ├── .env.example     # Frontend environment variable template
│   └── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested with v22+)
- **npm** v9+
- **MongoDB** (local MongoDB Community Server running on `mongodb://127.0.0.1:27017` or a MongoDB Atlas connection string)

---

## Setup Instructions

The `backend` and `frontend` applications are fully decoupled and can be installed and run independently.

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (copy from `backend/.env.example`):

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/house_rental_system
JWT_SECRET=change_this_to_a_strong_random_secret_in_production
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

Run the backend server:

```bash
# Development mode (auto-reloads with nodemon)
npm run dev

# Production mode
npm start
```

Verify the API health endpoint:

```text
GET http://localhost:5000/api/v1/health
```

---

### 2. Frontend Setup

Open a separate terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in `frontend/` (copy from `frontend/.env.example`):

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Run the frontend development server:

```bash
# Development server (http://localhost:5173)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

---

## Available Scripts

### Backend (`backend/package.json`)
| Script | Description |
| --- | --- |
| `npm run dev` | Starts the Express server with `nodemon` |
| `npm start` | Starts the Express server with `node` |

### Frontend (`frontend/package.json`)
| Script | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server on port `5173` |
| `npm run build` | Builds the production bundle to `frontend/dist` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint across frontend source files |
