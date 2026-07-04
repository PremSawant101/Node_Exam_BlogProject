// Main server file
const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const articleRoutes = require("./routes/articleRoutes");
const commentRoutes = require("./routes/commentRoutes");
const { attachUser } = require("./middleware/authMiddleware");

const app = express();

// connect to MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/blogExamDB")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB connection error: " + err));

// view engine setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use(attachUser);

// routes
app.use("/", authRoutes);
app.use("/articles", articleRoutes);
app.use("/comments", commentRoutes);

// redirect root to articles list
app.get("/", (req, res) => {
  res.redirect("/articles");
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});
