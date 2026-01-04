if(!process.env.NODE_ENV != "production"){
  require("dotenv").config();
}
const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
const app = express();
const port = 3000;
const dbUrl = process.env.ATLASDB_URL;

app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));

const store = MongoStore.create({
  mongoUrl: dbUrl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 3600
})

store.on("error", () => {
  console.log("Error in Mongo Session Store", err);
})

app.use(
  session({
    secret: process.env.SECRET,
    store: store,
    resave: false,
    saveUninitialized: true,
    cookie: {
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
    },
  })
);

app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
  res.locals.success = req.flash("success"); // `req.flash(...)` returns an array containing the message
  res.locals.failure = req.flash("failure");
  res.locals.errorFlash = req.flash("errorFlash");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

main()
  .then((res) => {
    console.log("Connection with DB successful");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  mongoose.connect(dbUrl);
}

app.get("/", (req, res, next) => {
  // res.send("<h1><u><b><i>Home Page</i></b></u></h1>");
  res.redirect("/listings");
});

// app.get("/demouser", async (req, res) => {
//   let fakeUser = new User({
//     email: "fakeuser@gmail.com",
//     username: "delta-student"
//   });
//   let registeredUser = await User.register(fakeUser, "helloworld");
//   console.log(registeredUser);
//   res.send(registeredUser);
// });

app.all("/*splat", (req, res, next) => {
  next(new ExpressError(404, "Page not found!"));
});

app.use((err, req, res, next) => {
  const { status = 500, message = "Some error occured!" } = err;
  res.status(status).render("error.ejs", { err });
});

app.listen(port, () => {
  console.log(`App listening on ${port}`);
});
