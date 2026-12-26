const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Design = require("../models/Design");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

/**
 * Server-side cart. Every add/update re-validates product existence,
 * active status, size availability and stock against the DB.
 */

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
};

const validateItem = async ({ productId, designId, size, quantity, isCustom }) => {
  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ApiError(400, "Product is not available");
  if (size && product.sizes.length && !product.sizes.includes(size)) {
    throw new ApiError(400, `Size ${size} is not available for ${product.name}`);
  }
  if (quantity > product.stockQuantity) {
    throw new ApiError(400, `Only ${product.stockQuantity} unit(s) of ${product.name} available`);
  }
  if (isCustom) {
    if (!designId) throw new ApiError(400, "designId is required for custom items");
    const design = await Design.findById(designId);
    if (!design) throw new ApiError(400, "Design not found");
  }
  return product;
};

// GET /cart
const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const populated = await Cart.findById(cart._id).populate("items.product items.design");
  new ApiResponse(200, { cart: populated }, "Cart").send(res);
});

// POST /cart/items
const addItem = asyncHandler(async (req, res) => {
  const { productId, designId, size, color, quantity, isCustom } = req.validated.body;
  await validateItem({ productId, designId, size, quantity, isCustom });

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find(
    (i) => String(i.product) === String(productId) && i.size === size && i.color === color && Boolean(i.isCustom) === Boolean(isCustom)
  );
  if (existing) {
    existing.quantity += quantity;
    const product = await Product.findById(productId);
    if (existing.quantity > product.stockQuantity) throw new ApiError(400, "Quantity exceeds available stock");
  } else {
    cart.items.push({ product: productId, design: designId || null, size, color, quantity, isCustom });
  }
  await cart.save();
  const populated = await Cart.findById(cart._id).populate("items.product items.design");
  new ApiResponse(200, { cart: populated }, "Item added to cart").send(res);
});

// PUT /cart/items/:itemId
const updateItem = asyncHandler(async (req, res) => {
  const { quantity } = req.validated.body;
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) throw new ApiError(404, "Cart item not found");
  const product = await Product.findById(item.product);
  if (quantity > product.stockQuantity) throw new ApiError(400, "Quantity exceeds available stock");
  item.quantity = quantity;
  await cart.save();
  const populated = await Cart.findById(cart._id).populate("items.product items.design");
  new ApiResponse(200, { cart: populated }, "Cart updated").send(res);
});

// DELETE /cart/items/:itemId
const removeItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) throw new ApiError(404, "Cart item not found");
  item.deleteOne();
  await cart.save();
  new ApiResponse(200, { cart }, "Item removed").send(res);
});

// DELETE /cart
const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();
  new ApiResponse(200, { cart }, "Cart cleared").send(res);
});

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };
