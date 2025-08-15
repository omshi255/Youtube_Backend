# YouTube Backend (Node.js + Express + MongoDB)

A production-ready backend for a YouTube-like app with JWT auth, refresh tokens, file uploads (multer), input validation, pagination, and robust middleware.

## Features
- Express + MongoDB (Mongoose)
- JWT Auth (access + refresh), token rotation, logout & invalidation
- Role-based guard (user, admin)
- Secure defaults: Helmet, CORS, rate limit, xss-clean, cookie-parser
- Multer uploads (avatars, thumbnails) with file type/size checks
- Centralized error handling with consistent JSON errors
- Validation with Joi
- Pagination, search, and ownership checks
- Docker + docker-compose for one-command setup
- Postman collection for complete flow tests

## Quick Start
```bash
cp .env.example .env
# edit .env secrets and CORS_ORIGIN
docker-compose up -d --build
# or, if running locally without Docker:
npm install
npm run dev
```

API base: `http://localhost:8080/api/v1`

## Folders
- `src/controllers` — route handlers
- `src/middleware` — auth, rate limiting, error handler, validation
- `src/models` — Mongoose models
- `src/routes` — route definitions
- `src/utils` — helpers (jwt, password, multer)
- `uploads/` — local file uploads (avatars, thumbnails)

## Postman
Import `postman/YouTubeBackend.postman_collection.json` and run the "Full Auth + CRUD Flow" collection runner.
