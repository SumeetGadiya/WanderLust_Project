const Joi = require("joi");
module.exports.listingSchema = Joi.object({
  title: Joi.string().trim().min(1).required(),
  description: Joi.string().trim().min(1).required(),
  price: Joi.number().min(0).required(),
  location: Joi.string().trim().min(1).required(),
  country: Joi.string().trim().min(1).required(),
});

module.exports.reviewSchema = Joi.object({
  rating: Joi.number().min(1).max(5).required(),
  comment: Joi.string().required()
});