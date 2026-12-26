const config = require("../config/env");
const ApiError = require("../utils/ApiError");
const cloudinaryService = require("./cloudinaryService");

/**
 * AI Fashion Studio provider layer.
 * Uses REAL provider APIs (OpenAI / Replicate) via server-side fetch.
 * API keys live in env only. If no provider is configured, calls fail
 * honestly with 503 — we never fake AI responses.
 */

const isConfigured = () => Boolean(config.ai.openaiKey || config.ai.replicateToken);

const requireProvider = () => {
  if (!isConfigured()) {
    throw new ApiError(503, "AI provider is not configured. Set OPENAI_API_KEY or REPLICATE_API_TOKEN on the server.");
  }
};

/** Text-to-design generation via OpenAI Images (dall-e-3). */
const generateWithOpenAI = async ({ prompt, style }) => {
  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.ai.openaiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "dall-e-3",
      prompt: `${prompt}. Style: ${style}. Bold streetwear graphic, high contrast, print-ready, centered composition, plain background.`,
      size: "1024x1024",
      n: 1,
      response_format: "b64_json",
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ApiError(502, `AI provider error (${res.status}): ${body.slice(0, 200)}`);
  }
  const data = await res.json();
  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) throw new ApiError(502, "AI provider returned no image");
  return Buffer.from(b64, "base64");
};

/** Text-to-design via Replicate (flux-schnell). */
const generateWithReplicate = async ({ prompt, style }) => {
  const res = await fetch("https://api.replicate.com/v1/models/black-forest-labs/flux-schnell/predictions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.ai.replicateToken}`,
      "Content-Type": "application/json",
      Prefer: "wait",
    },
    body: JSON.stringify({ input: { prompt: `${prompt}. Style: ${style}. Streetwear graphic, print-ready.`, aspect_ratio: "1:1" } }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ApiError(502, `AI provider error (${res.status}): ${body.slice(0, 200)}`);
  }
  const data = await res.json();
  const url = data?.output?.[0];
  if (!url) throw new ApiError(502, "AI provider returned no image");
  const imgRes = await fetch(url);
  if (!imgRes.ok) throw new ApiError(502, "Failed to download generated image");
  return Buffer.from(await imgRes.arrayBuffer());
};

/**
 * Generate artwork → upload to Cloudinary → return public URL.
 * Throws 503 when unconfigured (honest failure, no mock generation).
 */
const generateArtwork = async ({ prompt, style = "Streetwear" }) => {
  requireProvider();
  const buffer = config.ai.openaiKey
    ? await generateWithOpenAI({ prompt, style })
    : await generateWithReplicate({ prompt, style });
  const uploaded = await cloudinaryService.uploadBuffer(buffer, { folder: "zevora/ai-artwork" });
  return {
    imageUrl: uploaded.secure_url,
    publicId: uploaded.public_id,
    provider: config.ai.openaiKey ? "openai" : "replicate",
    model: config.ai.openaiKey ? "dall-e-3" : "flux-schnell",
    prompt,
    style,
  };
};

/** Logo generation — same provider path, logo-tuned prompt. */
const generateLogo = async ({ prompt }) =>
  generateArtwork({ prompt: `Minimal fashion logo mark, monochrome, vector style: ${prompt}`, style: "Minimal" });

/**
 * Background removal / enhancement / image-to-design require dedicated
 * provider models. We expose them as explicit 501s until a provider
 * model is wired — never silently mocked.
 */
const notWired = (feature) => {
  throw new ApiError(501, `${feature} is not wired to a provider model yet. Configure a provider integration in services/aiService.js.`);
};

module.exports = {
  isConfigured,
  generateArtwork,
  generateLogo,
  removeBackground: () => notWired("Background removal"),
  enhanceImage: () => notWired("Image enhancement"),
  imageToDesign: () => notWired("Image-to-design"),
  qualityCheck: () => notWired("AI design quality check"),
  recommendations: () => notWired("AI fashion recommendations"),
};
