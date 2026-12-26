const express = require("express");
const cart = require("../controllers/cartController");
const validate = require("../middleware/validate");
const { authenticate, requireUser } = require("../middleware/auth");
const v = require("../validators/orderValidators");

const router = express.Router();

router.use(authenticate, requireUser);

router.get("/", cart.getCart);
router.post("/items", validate({ body: v.cartItemSchema }), cart.addItem);
router.put("/items/:itemId", validate({ body: v.updateCartItemSchema }), cart.updateItem);
router.delete("/items/:itemId", cart.removeItem);
router.delete("/", cart.clearCart);

module.exports = router;
