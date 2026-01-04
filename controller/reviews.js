const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const ExpressError = require("../utils/ExpressError.js");

module.exports.postReview = async (req, res, next) => {
  let listing = await Listing.findById(req.params.id);
  const newReview = new Review(req.body);
  newReview.author = req.user._id;
  listing.reviews.push(newReview);
  await newReview.save();
  await listing.save(); // `.save()` is also used to save changes made to an already existing document
  // console.log("New review saved");
  req.flash("success", "Review Added!");
  res.redirect(`/listings/${req.params.id}`);
};

module.exports.destroyReview = async (req, res, next) => {
  let { id, reviewId } = req.params;
  // Review.deleteOne({_id: id});
  await Review.findByIdAndDelete(reviewId);
  await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  req.flash("success", "Review Deleted!");
  res.redirect(`/listings/${id}`);
};
