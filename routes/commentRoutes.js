const express = require("express");
const router = express.Router();
const commentController = require("../controllers/commentController");
const { isLoggedIn } = require("../middleware/authMiddleware");

// delete comment (protected)
router.post("/delete/:id", isLoggedIn, commentController.deleteComment);

module.exports = router;
