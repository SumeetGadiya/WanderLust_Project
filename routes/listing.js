const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner, validateListing, validateImageFile} = require("../middleware.js");
const listingController = require("../controller/listings.js");
const multer = require("multer");
const {storage} = require("../config/cloudConfig.js");
const upload = multer({storage: storage});

router
  .route("/")
  .get(wrapAsync(listingController.index)) // Index route
  .post(isLoggedIn, upload.single("image"), validateListing, validateImageFile, wrapAsync(listingController.postListing)); // Create route

router.get("/new", isLoggedIn, listingController.renderNewForm); // New route

router
  .route("/:id")
  .get(wrapAsync(listingController.showListing)) // Show route

  .put(isLoggedIn, isOwner, upload.single("image"), validateListing, wrapAsync(listingController.updateListing)) // Update route
  .delete(isLoggedIn, isOwner, upload.none(), wrapAsync(listingController.destroyListing)); // Destroy route

router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm)); // Edit route

module.exports = router;
