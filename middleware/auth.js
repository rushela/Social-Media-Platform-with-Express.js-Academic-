const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "social-media-secret";

// Validate JWT tokens sent through the Authorization header.
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: "Authorization header is required." });
  }

  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Token must be in the format: Bearer <token>." });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token." });
    }

    req.user = decoded;
    next();
  });
}

module.exports = authenticateToken;
