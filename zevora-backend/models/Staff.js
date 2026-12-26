const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

/**
 * Employee account (Manager + all department staff).
 * Created ONLY by Super Admin via /admin/staff. No public registration.
 */
const staffSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, "Invalid email"] },
    phone: { type: String, trim: true, default: "" },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: mongoose.Schema.Types.ObjectId, ref: "Role", required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: "Department", required: true },
    manager: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
    isActive: { type: Boolean, default: true },
    mustChangePassword: { type: Boolean, default: false },
    lastLoginAt: { type: Date },
    refreshTokens: [{ type: String, select: false }],
  },
  { timestamps: true }
);

staffSchema.index({ role: 1, department: 1 });

staffSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  return next();
});

staffSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

staffSchema.methods.toSafeJSON = function toSafeJSON() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshTokens;
  return obj;
};

module.exports = mongoose.model("Staff", staffSchema);
