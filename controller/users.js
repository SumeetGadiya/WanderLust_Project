const User = require("../models/user.js");
const ExpressError = require("../utils/ExpressError.js")

module.exports.renderSignupForm = async (req, res) => {
  res.render("users/signup.ejs");
};

module.exports.renderLoginForm = async (req, res) => {
  res.render("users/login.ejs");
};

module.exports.logout = async (req, res) => {
  req.logout((err) => {
    if (err) return next(new ExpressError(500, err.message));
    req.flash("success", "Logged out successfully");
    res.redirect("/listings");
  });
};

module.exports.signup = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const newUser = new User({ email, username });
    const registeredUser = await User.register(newUser, password);
    // console.log(registeredUser);
    req.login(registeredUser, (err) => {
      if (err) next(new ExpressError(500, err.message));
      req.flash("success", "User successfully registered");
      return res.redirect("/listings");
    });
  } catch (err) {
    req.flash("errorFlash", "This username is already taken!");
    res.redirect("/signup");
  }
};

module.exports.postLogin = async (req, res) => {
  // console.log(req.user);
  req.flash("success", "Welcome to WanderLust!");
  let redirectUrl = res.locals.redirectUrl || "/listings";
  res.redirect(redirectUrl);
};
