const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { JWT_SECRET } = require("../middleware/authMiddleware");

// show register form
exports.getRegister = (req, res) => {
  res.render("register", { error: null });
};

// handle register
exports.postRegister = async (req, res) => {
  try {
    const { username, password, role } = req.body;

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.render("register", { error: "Username already taken" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username,
      password: hashedPassword,
      role: role === "admin" ? "admin" : "user"
    });

    await newUser.save();
    res.redirect("/login");
  } catch (err) {
    console.log(err);
    res.render("register", { error: "Something went wrong. Try again." });
  }
};

// show login form
exports.getLogin = (req, res) => {
  res.render("login", { error: null });
};

// handle login
exports.postLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) {
      return res.render("login", { error: "Invalid username or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.render("login", { error: "Invalid username or password" });
    }

    const token = jwt.sign(
      {
        id: user._id,
        username: user.username,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, { httpOnly: true });
    res.redirect("/articles");
  } catch (err) {
    console.log(err);
    res.render("login", { error: "Something went wrong. Try again." });
  }
};

// logout
exports.logout = (req, res) => {
  res.clearCookie("token");
  res.redirect("/login");
};
