const express = require("express");
const wishlist = require("../controllers/wishlistController");
const { authenticate, requireUser } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate, requireUser);

router.get("/", wishlist.getWishlist);
router.post("/:productId", wishlist.addToWishlist);
router.delete("/:productId", wishlist.removeFromWishlist);

module.exports = router;
