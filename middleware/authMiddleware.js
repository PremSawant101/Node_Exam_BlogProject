const jwt = require("jsonwebtoken");

const JWT_SECRET = "mysecretkey123";

// reads token if present and attaches user, but does not block access
function attachUser(req, res, next) {
  const token = req.cookies.token;
  req.user = null;

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    } catch (err) {
      req.user = null;
    }
  }
  next();
}

// checks if user is logged in, attaches user info to req.user
function isLoggedIn(req, res, next) {
  const token = req.cookies.token;

  if (!token) {
    return res.redirect("/login");
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.redirect("/login");
  }
}

// checks if user has admin role
function isAdmin(req, res, next) {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).send("Access denied. Admins only.");
  }
}

module.exports = { isLoggedIn, isAdmin, attachUser, JWT_SECRET };
