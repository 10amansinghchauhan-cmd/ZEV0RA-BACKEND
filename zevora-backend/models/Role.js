const mongoose = require("mongoose");

/**
 * Role with a permission set. Permissions are strings from
 * utils/constants PERMISSIONS (e.g. "product:create", "*" for super-admin).
 */
const roleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    label: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    permissions: [{ type: String, trim: true }],
    isSystem: { type: Boolean, default: true }, // system roles cannot be deleted
  },
  { timestamps: true }
);


module.exports = mongoose.model("Role", roleSchema);
