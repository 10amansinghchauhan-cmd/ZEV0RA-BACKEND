const mongoose = require("mongoose");

/**
 * AI credit ledger per user. Credits are deducted ONLY after a successful
 * provider generation — failed generations never charge the user.
 */
const aiCreditSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    balance: { type: Number, default: 25, min: 0 },
    totalUsed: { type: Number, default: 0 },
    history: [
      {
        action: { type: String, required: true }, // generate / enhance / topup / refund
        credits: { type: Number, required: true }, // negative = spent
        reference: { type: String, default: "" },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("AICredit", aiCreditSchema);
