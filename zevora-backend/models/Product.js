const mongoose = require("mongoose");

/**
 * Product catalogue entry. Prices here are the source of truth —
 * order items snapshot them at purchase time.
 */
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    description: { type: String, default: "" },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    type: { type: String, default: "Regular", trim: true }, // Oversized / Regular / Hoodie / …
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, default: null, min: 0 },
    images: [{ type: String }],
    sizes: [{ type: String, trim: true }],
    colors: [{ type: String, trim: true }],
    fabric: { type: String, default: "" },
    gsm: { type: String, default: "" },
    stockQuantity: { type: Number, default: 0, min: 0 },
    sku: { type: String, unique: true, trim: true },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    isBestseller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0 },
    tags: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

productSchema.pre("validate", function slugify(next) {
  if (this.isModified("name") || !this.slug) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }
  if (!this.sku) {
    this.sku = `ZV-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  }
  return next();
});

// Effective selling price
productSchema.methods.effectivePrice = function effectivePrice() {
  return this.discountPrice && this.discountPrice < this.price ? this.discountPrice : this.price;
};

productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ isFeatured: 1, isBestseller: 1, isNewArrival: 1 });
productSchema.index({ name: "text", description: "text", tags: "text" });

module.exports = mongoose.model("Product", productSchema);
