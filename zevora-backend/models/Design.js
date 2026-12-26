const mongoose = require("mongoose");
const { DESIGN_STATUS } = require("../utils/constants");

/**
 * Customer-created custom design.
 * editorConfig stores the full structured editor state (elements, fonts,
 * positions, colours) so designs can be re-opened and edited later.
 * Status workflow: draft → submitted → under-review → approved/rejected
 * → production-ready. Only staff may move it past "submitted".
 */
const designSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    baseProduct: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    title: { type: String, default: "Untitled Design", trim: true },
    editorConfig: { type: mongoose.Schema.Types.Mixed, required: true },
    frontPreview: { type: String, default: "" },
    backPreview: { type: String, default: "" },
    sleevePreview: { type: String, default: "" },
    artworkUrls: [{ type: String }],
    status: { type: String, enum: DESIGN_STATUS, default: "draft" },
    customizationCharge: { type: Number, default: 0, min: 0 }, // computed server-side
    reviewNote: { type: String, default: "" },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
    reviewedAt: { type: Date, default: null },
    isPublic: { type: Boolean, default: false }, // shared to community
    likes: { type: Number, default: 0 },
    votes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

designSchema.index({ user: 1, createdAt: -1 });
designSchema.index({ status: 1 });
designSchema.index({ isPublic: 1, likes: -1 });

module.exports = mongoose.model("Design", designSchema);
