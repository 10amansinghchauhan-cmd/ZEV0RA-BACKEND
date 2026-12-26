const mongoose = require("mongoose");

/** Organizational department (Design, Production, Warehouse, …). */
const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: "" },
    head: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

departmentSchema.pre("validate", function slugify(next) {
  if (this.isModified("name") || !this.slug) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }
  return next();
});

module.exports = mongoose.model("Department", departmentSchema);
