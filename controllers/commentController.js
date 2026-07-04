const Comment = require("../models/Comment");
const Article = require("../models/Article");

// add comment to an article
exports.postAddComment = async (req, res) => {
  try {
    const { text } = req.body;
    const { articleId } = req.params;

    const newComment = new Comment({
      text,
      article: articleId,
      user: req.user.id
    });

    await newComment.save();
    res.redirect("/articles/" + articleId);
  } catch (err) {
    console.log(err);
    res.send("Error adding comment");
  }
};

// delete a comment
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.send("Comment not found");
    }

    // only comment owner or admin can delete
    if (comment.user.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).send("You are not allowed to delete this comment");
    }

    const articleId = comment.article;
    await Comment.findByIdAndDelete(req.params.id);

    res.redirect("/articles/" + articleId);
  } catch (err) {
    console.log(err);
    res.send("Error deleting comment");
  }
};
