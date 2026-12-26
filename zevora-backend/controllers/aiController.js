const AICredit = require("../models/AICredit");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const aiService = require("../services/aiService");
const config = require("../config/env");

/**
 * AI Fashion Studio API.
 * - Credits are checked BEFORE generation and deducted ONLY on success.
 * - Generation calls a REAL provider (OpenAI/Replicate) server-side.
 * - Unconfigured provider → honest 503. No mock AI responses, ever.
 */

const getOrCreateCredits = async (userId) => {
  let credits = await AICredit.findOne({ user: userId });
  if (!credits) credits = await AICredit.create({ user: userId, balance: 25 });
  return credits;
};

const spendCredits = async (credits, amount, action, reference = "") => {
  if (credits.balance < amount) throw new ApiError(402, `Insufficient AI credits (need ${amount}, have ${credits.balance})`);
  credits.balance -= amount;
  credits.totalUsed += amount;
  credits.history.push({ action, credits: -amount, reference });
  await credits.save();
};

// GET /ai/credits
const getCredits = asyncHandler(async (req, res) => {
  const credits = await getOrCreateCredits(req.user._id);
  new ApiResponse(200, { balance: credits.balance, totalUsed: credits.totalUsed, history: credits.history.slice(-20) }, "AI credits").send(res);
});

// POST /ai/generate — text-to-design
const generate = asyncHandler(async (req, res) => {
  const { prompt, style } = req.body;
  if (!prompt || !String(prompt).trim()) throw new ApiError(400, "A prompt is required");

  const credits = await getOrCreateCredits(req.user._id);
  const cost = config.ai.costGenerate;
  if (credits.balance < cost) throw new ApiError(402, "Insufficient AI credits");

  // Generate first — deduct only on success
  const result = await aiService.generateArtwork({ prompt, style: style || "Streetwear" });
  await spendCredits(credits, cost, "generate", result.publicId);

  new ApiResponse(200, { artwork: result, balance: credits.balance }, "Artwork generated").send(res);
});

// POST /ai/logo — AI logo generation
const generateLogo = asyncHandler(async (req, res) => {
  const { prompt } = req.body;
  if (!prompt || !String(prompt).trim()) throw new ApiError(400, "A prompt is required");
  const credits = await getOrCreateCredits(req.user._id);
  const cost = config.ai.costGenerate;
  if (credits.balance < cost) throw new ApiError(402, "Insufficient AI credits");
  const result = await aiService.generateLogo({ prompt });
  await spendCredits(credits, cost, "logo", result.publicId);
  new ApiResponse(200, { artwork: result, balance: credits.balance }, "Logo generated").send(res);
});

// POST /ai/remove-background | /enhance | /image-to-design | /quality-check | /recommendations
// These delegate to aiService which throws an honest 501 until a provider model is wired.
const removeBackground = asyncHandler(async (req, res) => { await aiService.removeBackground(req.body); });
const enhance = asyncHandler(async (req, res) => { await aiService.enhanceImage(req.body); });
const imageToDesign = asyncHandler(async (req, res) => { await aiService.imageToDesign(req.body); });
const qualityCheck = asyncHandler(async (req, res) => { await aiService.qualityCheck(req.body); });
const recommendations = asyncHandler(async (req, res) => { await aiService.recommendations(req.body); });

module.exports = {
  getCredits, generate, generateLogo,
  removeBackground, enhance, imageToDesign, qualityCheck, recommendations,
};
