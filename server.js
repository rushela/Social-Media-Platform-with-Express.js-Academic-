const express = require("express");
const path = require("path");
const fs = require("fs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const createPostsRouter = require("./routes/posts");

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "social-media-secret";
const UPLOADS_DIR = path.join(__dirname, "uploads");
const PAGE_SIZE = 5;

// In-memory storage.
const posts = [];
let nextPostId = 1;
const users = [
  { id: 1, username: "admin", password: "admin123" },
  { id: 2, username: "john", password: "john123" },
];

function getNextPostId() {
  const id = nextPostId;
  nextPostId += 1;
  return id;
}

// Ensure uploads folder exists for multer storage.
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// App and view setup.
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(UPLOADS_DIR));

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, UPLOADS_DIR);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `image-${uniqueSuffix}${ext}`);
    },
  }),
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed."));
    }

    return cb(null, true);
  },
});

// Render paginated posts in a dynamic EJS page.
app.get("/", (req, res) => {
  const parsedPage = Number.parseInt(req.query.page, 10);
  const orderedPosts = [...posts].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  const totalPosts = orderedPosts.length;
  const totalPages = Math.max(1, Math.ceil(totalPosts / PAGE_SIZE));
  const page = Number.isInteger(parsedPage) && parsedPage > 0
    ? Math.min(parsedPage, totalPages)
    : 1;

  const startIndex = (page - 1) * PAGE_SIZE;
  const paginatedPosts = orderedPosts.slice(startIndex, startIndex + PAGE_SIZE);

  return res.render("index", {
    posts: paginatedPosts,
    pagination: {
      page,
      pageSize: PAGE_SIZE,
      totalPosts,
      totalPages,
    },
  });
});

// Create a post from the EJS form, with optional image upload.
app.post("/posts/form", upload.single("image"), (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return res.status(400).send("Title and content are required.");
  }

  const newPost = {
    id: getNextPostId(),
    title: title.trim(),
    content: content.trim(),
    image: req.file ? `/uploads/${req.file.filename}` : null,
    createdAt: new Date().toISOString(),
  };

  posts.push(newPost);
  return res.redirect("/?page=1");
});

// Simple in-memory login and JWT generation.
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  const user = users.find(
    (item) => item.username === username && item.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid username or password." });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  return res.json({ token });
});

// Upload a single image file and return its path.
app.post("/upload", upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Image file is required." });
  }

  return res.status(201).json({
    message: "Image uploaded successfully.",
    filePath: `/uploads/${req.file.filename}`,
  });
});

// Modular posts routes.
app.use("/posts", createPostsRouter({ posts, getNextPostId }));

// Handle unknown routes.
app.use((req, res) => {
  return res.status(404).json({ error: "Route not found." });
});

// Centralized error handler.
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }

  if (err) {
    return res.status(400).json({ error: err.message || "Request failed." });
  }

  return next();
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});