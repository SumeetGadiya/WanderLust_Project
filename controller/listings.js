const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");

module.exports.index = async (req, res) => {
  const data = await Listing.find({});
  res.render("listings/listings.ejs", { data });
  // res.send("Listings");
};

module.exports.renderNewForm = (req, res) => {
  // console.log(req.user);
  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res, next) => {
  const { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");
  if (!listing) {
    req.flash("errorFlash", "Listing doesn't exist");
    return res.redirect("/listings");
  }
  // if(!listing) return next(new ExpressError(404, "Listing not found"));
  res.render("listings/show.ejs", { listing });
};

module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("errorFlash", "Listing doesn't exist");
    return res.redirect("/listings");
  }
  let originalImageUrl = listing.image.url;
  originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
  res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.postListing = async (req, res) => {
  const listing = req.body;
  const newListing = new Listing({
    title: listing.title,
    description: listing.description,
    price: listing.price,
    location: listing.location,
    country: listing.country,
    owner: req.user._id,
  });
  if (req.file) {
    const url = req.file.path;
    const filename = req.file.filename;
    newListing.image = {
      url: url,
      filename: filename,
    };
  }
  const listedListing = await newListing.save();
  if (listedListing) {
    req.flash("success", "Listing successfully listed");
  } else {
    req.flash("failure", "Listing not listed");
  }
  res.redirect("/listings");
  // res.send(req.file);
};

module.exports.updateListing = async (req, res, next) => {
  const { id } = req.params;
  const editedListing = req.body;
  if (req.file) {
    const url = req.file.path;
    const filename = req.file.filename;
    editedListing.image = {
      url: url,
      filename: filename,
    };
  }
  const updatedListing = await Listing.findByIdAndUpdate(id, editedListing, {
    new: true,
    runValidators: true,
  });
  req.flash("success", "Listing Updated!");
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
  const { id } = req.params;
  const deletedListing = await Listing.findByIdAndDelete(id);
  if (!deletedListing) {
    return next(new ExpressError(404, "Listing not found!"));
  }
  req.flash("success", "Listing Deleted!");
  res.redirect("/listings");
};
