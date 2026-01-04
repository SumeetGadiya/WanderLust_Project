const mongoose = require("mongoose");
const Review = require("./review.js");
const User = require("./user.js");

const listingSchema = mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  image: {
    url: {
      type: String,
      required: true,
    },
    filename: {
      type: String,
      default: "defaultListingImage",
    },
    // type: String,
    // default: "/images/villa.jpg",
    // set: (v) => (v === "" ? "/images/villa.jpg" : v),
  },
  price: {
    type: Number,
    required: true,
  },
  location: {
    type: String,
  },
  country: {
    type: String,
  },
  reviews: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
});

listingSchema.post("findOneAndDelete", async (listing, next) => {
  //   console.log(listing);
  if (listing && listing.reviews.length > 0) {
    let deletedReviews = await Review.deleteMany({
      _id: { $in: listing.reviews },
    });
    // console.log(deletedReviews);
  }
  next();
});

const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;
