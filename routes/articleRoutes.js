const express = require("express");
const router = express.Router();
const articleController = require("../controllers/articleController");
const commentController = require("../controllers/commentController");
const { isLoggedIn } = require("../middleware/authMiddleware");

// all articles (public)
router.get("/", articleController.getAllArticles);

// my articles (protected)
router.get("/my-articles", isLoggedIn, articleController.getMyArticles);

// add article (protected)
router.get("/add", isLoggedIn, articleController.getAddArticleForm);
router.post("/add", isLoggedIn, articleController.postAddArticle);

// edit article (protected)
router.get("/edit/:id", isLoggedIn, articleController.getEditArticleForm);
router.post("/edit/:id", isLoggedIn, articleController.postEditArticle);

// delete article (protected)
router.post("/delete/:id", isLoggedIn, articleController.deleteArticle);

// add comment on an article (protected)
router.post("/:articleId/comments", isLoggedIn, commentController.postAddComment);

// single article view (public) - kept after other routes to avoid clashing with /add, /my-articles
router.get("/:id", articleController.getArticleById);

module.exports = router;
