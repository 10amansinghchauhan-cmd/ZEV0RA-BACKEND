const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

const getOrCreate = async (userId) => {
  let w = await Wishlist.findOne({ user: userId });
  if (!w) w = await Wishlist.create({ user: userId, products: [] });
  return w;
};

// GET /wishlist
const getWishlist = asyncHandler(async (req, res) => {
  const w = await getOrCreate(req.user._id);
  const populated = await Wishlist.findById(w._id).populate("products");
  new ApiResponse(200, { wishlist: populated }, "Wishlist").send(res);
});

// POST /wishlist/:productId
const addToWishlist = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new ApiError(404, "Product not found");
  const w = await getOrCreate(req.user._id);
  if (!w.products.some((p) => String(p) === String(product._id))) {
    w.products.push(product._id);
    await w.save();
  }
  new ApiResponse(200, { wishlist: w }, "Added to wishlist").send(res);
});

// DELETE /wishlist/:productId
const removeFromWishlist = asyncHandler(async (req, res) => {
  const w = await getOrCreate(req.user._id);
  w.products = w.products.filter((p) => String(p) !== String(req.params.productId));
  await w.save();
  new ApiResponse(200, { wishlist: w }, "Removed from wishlist").send(res);
});

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
