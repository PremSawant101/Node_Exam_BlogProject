const Article = require("../models/Article");
const User = require("../models/User");

// show all articles
exports.getAllArticles = async (req, res) => {
  try {
    const articles = await Article.find().populate("author", "username");
    res.render("articleList", { articles, user: req.user });
  } catch (err) {
    console.log(err);
    res.send("Error loading articles");
  }
};

// show only logged in user's articles
exports.getMyArticles = async (req, res) => {
  try {
    const articles = await Article.find({ author: req.user.id }).populate(
      "author",
      "username"
    );
    res.render("myArticles", { articles, user: req.user });
  } catch (err) {
    console.log(err);
    res.send("Error loading your articles");
  }
};

// show form to add new article
exports.getAddArticleForm = (req, res) => {
  res.render("articleForm", { article: null, user: req.user });
};

// handle add new article
exports.postAddArticle = async (req, res) => {
  try {
    const { title, content } = req.body;

    const newArticle = new Article({
      title,
      content,
      author: req.user.id
    });

    await newArticle.save();

    // add reference to user
    await User.findByIdAndUpdate(req.user.id, {
      $push: { articles: newArticle._id }
    });

    res.redirect("/articles/my-articles");
  } catch (err) {
    console.log(err);
    res.send("Error creating article");
  }
};

// show single article with comments
exports.getArticleById = async (req, res) => {
  try {
    const Comment = require("../models/Comment");
    const article = await Article.findById(req.params.id).populate(
      "author",
      "username"
    );

    if (!article) {
      return res.send("Article not found");
    }

    const comments = await Comment.find({ article: article._id }).populate(
      "user",
      "username"
    );

    res.render("articleItem", { article, comments, user: req.user });
  } catch (err) {
    console.log(err);
    res.send("Error loading article");
  }
};

// show form to edit article
exports.getEditArticleForm = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.send("Article not found");
    }

    // only author can edit
    if (article.author.toString() !== req.user.id) {
      return res.status(403).send("You are not allowed to edit this article");
    }

    res.render("articleForm", { article, user: req.user });
  } catch (err) {
    console.log(err);
    res.send("Error loading article");
  }
};

// handle update article
exports.postEditArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.send("Article not found");
    }

    if (article.author.toString() !== req.user.id) {
      return res.status(403).send("You are not allowed to edit this article");
    }

    article.title = req.body.title;
    article.content = req.body.content;
    await article.save();

    res.redirect("/articles/my-articles");
  } catch (err) {
    console.log(err);
    res.send("Error updating article");
  }
};

// handle delete article
exports.deleteArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.send("Article not found");
    }

    // only author or admin can delete
    if (article.author.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).send("You are not allowed to delete this article");
    }

    const Comment = require("../models/Comment");
    await Comment.deleteMany({ article: article._id });
    await Article.findByIdAndDelete(req.params.id);

    await User.findByIdAndUpdate(article.author, {
      $pull: { articles: article._id }
    });

    res.redirect("/articles/my-articles");
  } catch (err) {
    console.log(err);
    res.send("Error deleting article");
  }
};
