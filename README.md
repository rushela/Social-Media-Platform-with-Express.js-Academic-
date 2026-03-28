# Building a Social Media Platform with Express.js

This project is an academic lab implementation of a social media backend using Express.js.
It includes a RESTful posts API, JWT authentication middleware, EJS-based dynamic pages, image uploads, and pagination.

## Overview

In this lab, you learn how to use Express.js to create a server-side backend for a social media platform. You build a RESTful API to handle HTTP requests for creating, reading, updating, and deleting posts. Data is stored in variables (in-memory arrays) for simplicity.

## Prerequisites

- Basic knowledge of JavaScript, Node.js, and Express.js
- A text editor like Visual Studio Code

## Goals

- Set up a basic Express.js server
- Create a RESTful API for creating, reading, updating, and deleting posts
- Use variables to store user and post data
- Use middleware to handle user authentication

## Project Scan (Current Structure)

```text
.
├── middleware/
│   └── auth.js
├── routes/
│   └── posts.js
├── uploads/
├── views/
│   └── index.ejs
├── package.json
└── server.js
```

## Tech Stack

- Node.js
- Express.js
- JWT (`jsonwebtoken`)
- Multer (image uploads)
- EJS (template engine)

## Installation and Run

1. Install dependencies:

```bash
npm install
```

2. Start the server:

```bash
npm start
```

3. Open in browser:

- UI: `http://localhost:3000`

## Environment Variables

Optional:

- `JWT_SECRET`: Secret key used to sign and verify JWT tokens

If not provided, the project falls back to a default development secret in code.

## Seeded Demo Users

- Username: `admin` | Password: `admin123`
- Username: `john` | Password: `john123`

## API Endpoints

### Authentication

- `POST /login`
  - Body:

```json
{
  "username": "admin",
  "password": "admin123"
}
```

  - Response:

```json
{
  "token": "<jwt-token>"
}
```

### Posts (RESTful API)

- `POST /posts` (Protected)
  - Headers: `Authorization: Bearer <token>`
  - Body:

```json
{
  "title": "My post",
  "content": "Hello world",
  "image": "/uploads/example.jpg"
}
```

- `GET /posts`
- `GET /posts?page=1` (Paginated)
- `GET /posts/:id`
- `PUT /posts/:id` (Protected)
  - Headers: `Authorization: Bearer <token>`
  - Body:

```json
{
  "title": "Updated title",
  "content": "Updated content"
}
```

- `DELETE /posts/:id` (Protected)
  - Headers: `Authorization: Bearer <token>`

### Image Upload

- `POST /upload`
  - Form-data: `image` (single file)

### UI Form Route

- `POST /posts/form`
  - Form-based post creation from EJS page
  - Supports optional image upload

## Assignment Steps Coverage

## 1) Set up a basic Express.js server

### a) Install Express.js and create project
- Done (`express` is listed in dependencies).

### b) Create a basic server that listens on a specific port
- Done (server listens on port `3000`).

### c) Test the server by sending an HTTP request
- Done (`GET /` returns the EJS-rendered page).

## 2) Create RESTful API for CRUD posts

### a) Define endpoints for create/read/update/delete
- Done (`POST`, `GET`, `GET/:id`, `PUT/:id`, `DELETE/:id`).

### b) Use middleware like `json()` for request bodies
- Done (`express.json()` enabled).

### c) Use variables to store post data
- Done (in-memory `posts` array and incremental `nextPostId`).

### d) Test API with tools like Postman
- Supported and verified via cURL/Postman workflow.

## 3) Use middleware for user authentication

### a) Create basic authentication using JWT
- Done (`POST /login` returns JWT).

### b) Define protected endpoints
- Done: `POST /posts`, `PUT /posts/:id`, `DELETE /posts/:id` require token.

### c) Test authentication with protected routes
- Done (missing token returns unauthorized; valid token allows access).

## 4) Add additional features

### a) Use template engine (EJS/Handlebars)
- Done (EJS configured and dynamic page rendered at `/`).

### b) Allow image upload for posts
- Done (`POST /upload`, plus UI form upload).

### c) Implement pagination
- Done on API (`GET /posts?page=1`) and displayed on UI.

## How to Verify Quickly (cURL)

1. Login and store token:

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  | node -pe 'JSON.parse(fs.readFileSync(0,"utf8")).token')
```

2. Create post (protected):

```bash
curl -i -X POST http://localhost:3000/posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","content":"Body"}'
```

3. Read paginated posts:

```bash
curl -i "http://localhost:3000/posts?page=1"
```

4. Update post (protected):

```bash
curl -i -X PUT http://localhost:3000/posts/1 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"content":"Updated"}'
```

5. Delete post (protected):

```bash
curl -i -X DELETE http://localhost:3000/posts/1 \
  -H "Authorization: Bearer $TOKEN"
```

6. Upload image:

```bash
curl -i -X POST http://localhost:3000/upload \
  -F "image=@/path/to/image.jpg"
```

## Notes and Limitations

- This project uses in-memory storage only. Data resets when the server restarts.
- Passwords are stored in plain text for lab/demo simplicity.
- A default JWT secret is used if `JWT_SECRET` is not set (suitable for local dev only).

## License

This project is for academic/lab use.
