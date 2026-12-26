const mongoose = require("mongoose");

/** Promotional banner / campaign slot for the storefront. */
const campaignSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "" },
    image: { type: String, default: "" },
    link: { type: String, default: "/shop" },
    placement: { type: String, default: "hero", trim: true }, // hero / banner / popup
    startsAt: { type: Date, default: Date.now },
    endsAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

campaignSchema.index({ placement: 1, isActive: 1 });

const newsletterSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    source: { type: String, default: "website" },
    isSubscribed: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Campaign = mongoose.model("Campaign", campaignSchema);
const NewsletterSubscriber = mongoose.model("NewsletterSubscriber", newsletterSchema);

module.exports = { Campaign, NewsletterSubscriber };
