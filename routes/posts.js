const express = require("express");
const authenticateToken = require("../middleware/auth");

const PAGE_SIZE = 5;

function createPostsRouter({ posts, getNextPostId }) {
  const router = express.Router();

  // Create a new post (protected).
  router.post("/", authenticateToken, (req, res) => {
    const { title, content, image } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: "Both title and content are required." });
    }

    const newPost = {
      id: getNextPostId(),
      title,
      content,
      image: image || null,
      createdAt: new Date().toISOString(),
    };

    posts.push(newPost);
    return res.status(201).json(newPost);
  });

  // Return paginated posts (5 posts per page).
  router.get("/", (req, res) => {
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

    return res.json({
      page,
      pageSize: PAGE_SIZE,
      totalPosts,
      totalPages,
      data: paginatedPosts,
    });
  });

  // Return a single post by id.
  router.get("/:id", (req, res) => {
    const id = Number.parseInt(req.params.id, 10);

    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Post id must be a valid number." });
    }

    const post = posts.find((item) => item.id === id);

    if (!post) {
      return res.status(404).json({ error: "Post not found." });
    }

    return res.json(post);
  });

  // Update title or content of a post (protected).
  router.put("/:id", authenticateToken, (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    const { title, content } = req.body;

    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Post id must be a valid number." });
    }

    if (title === undefined && content === undefined) {
      return res.status(400).json({ error: "At least title or content must be provided." });
    }

    const post = posts.find((item) => item.id === id);

    if (!post) {
      return res.status(404).json({ error: "Post not found." });
    }

    if (title !== undefined) {
      post.title = title;
    }

    if (content !== undefined) {
      post.content = content;
    }

    return res.json(post);
  });

  // Delete a post by id (protected).
  router.delete("/:id", authenticateToken, (req, res) => {
    const id = Number.parseInt(req.params.id, 10);

    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Post id must be a valid number." });
    }

    const postIndex = posts.findIndex((item) => item.id === id);

    if (postIndex === -1) {
      return res.status(404).json({ error: "Post not found." });
    }

    posts.splice(postIndex, 1);
    return res.json({ message: "Post deleted successfully." });
  });

  return router;
}

module.exports = createPostsRouter;
