const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

/**
 * Customer account. Public registration creates ONLY this model —
 * staff/admin accounts can never be created through public endpoints.
 */
const addressSchema = new mongoose.Schema(
  {
    label: { type: String, default: "Home" },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, trim: true },
    pinCode: { type: String, required: true, trim: true },
    country: { type: String, default: "India" },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, "Invalid email"] },
    phone: { type: String, trim: true, default: "" },
    password: { type: String, required: true, minlength: 6, select: false },
    avatar: { type: String, default: "" },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    addresses: [addressSchema],
    rewardPoints: { type: Number, default: 0 },
    referralCode: { type: String, unique: true, sparse: true },
    referredBy: { type: String, default: "" },
    // Hashed one-time tokens (never store raw)
    verifyTokenHash: { type: String, select: false },
    verifyTokenExpire: { type: Date, select: false },
    resetTokenHash: { type: String, select: false },
    resetTokenExpire: { type: Date, select: false },
    // Refresh tokens (hashed) for revocation / device sessions
    refreshTokens: [{ type: String, select: false }],
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.index({ phone: 1 });

// Hash password before save
userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  return next();
});

// Compare password
userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Safe serialization — never expose hashes/tokens
userSchema.methods.toSafeJSON = function toSafeJSON() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshTokens;
  delete obj.verifyTokenHash;
  delete obj.resetTokenHash;
  return obj;
};

module.exports = mongoose.model("User", userSchema);
