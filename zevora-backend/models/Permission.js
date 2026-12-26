const mongoose = require("mongoose");

/** Permission catalogue (seeded from utils/constants). */
const permissionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    label: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    group: { type: String, default: "general" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Permission", permissionSchema);
