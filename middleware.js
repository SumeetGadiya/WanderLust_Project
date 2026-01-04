const Listing = require("./models/listing.js");
const Review = require("./models/review.js");
const wrapAsync = require("./utils/wrapAsync.js");
const { listingSchema, reviewSchema } = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");

module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectUrl = req.originalUrl;
    // console.log(`${req.session.redirectUrl}`);
    req.flash("error", "Please log in to proceed!");
    return res.redirect("/login");
  }
  next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

module.exports.isOwner = wrapAsync(async (req, res, next) => {
  const { id } = req.params;
  const listing = await Listing.findById(id).populate("owner");
  // console.log(listing);
  if (!listing) {
    return next(new ExpressError(404, "Listing not found!"));
  }
  if (!listing.owner._id.equals(res.locals.currUser._id)) {
    req.flash("error", "You are not authorized to perform this operation");
    return res.redirect(`/listings/${id}`);
  }
  next();
});

module.exports.isReviewAuthor = wrapAsync(async (req, res, next) => {
  const { id, reviewId } = req.params;
  const review = await Review.findById(reviewId).populate("author");
  if (!review) {
    return next(new ExpressError(404, "Listing not found!"));
  }
  if (!review.author._id.equals(res.locals.currUser._id)) {
    req.flash("error", "You are not authorized to perform this operation");
    return res.redirect(`/listings/${id}`);
  }
  next();
});

module.exports.validateListing = function (req, res, next) {
  const result = listingSchema.validate(req.body);
  if (result.error) {
    return next(new ExpressError(400, result.error.details[0].message));
  }
  next();
};

module.exports.validateReview = function (req, res, next) {
  // if(!req.body.rating || req.body.rating < 1 || req.body.rating > 5 ){
  //   req.flash("error", "Please select a rating");
  //   return res.redirect(`/listings/${req.params.id}`);
  // }
  const result = reviewSchema.validate(req.body);
  if (result.error) {
    return next(new ExpressError(400, result.error.details[0].message));
  }
  next();
};

const allowedMimeTypes = ["image/jpeg", "image/jpg", "image/png"];

module.exports.validateImageFile = (req, res, next) => {
  if(!req.file){
    return next(new ExpressError(400, "Upload a image"));
  }
  if(!allowedMimeTypes.includes(req.file.mimetype)){
    return next(new ExpressError(400, "Only JPG, JPEG, and PNG images are allowed"));
  }
  if(req.file.size > 10 * 1024 * 1024){
    return next(new ExpressError(400, "Imagesize must be less than 10 MB"));
  }
  next();
}