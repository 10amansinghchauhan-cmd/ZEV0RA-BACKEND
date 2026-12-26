const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const config = require("../config/env");

/** Hash a one-time token (verification / reset) before storing in DB. */
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

/** Generate a random one-time token. */
const generateToken = () => crypto.randomBytes(32).toString("hex");

/** Sign an access JWT. Payload: { id, type: 'user' | 'staff' }. */
const signAccessToken = (id, type) =>
  jwt.sign({ id: String(id), type }, config.jwt.secret, { expiresIn: config.jwt.expire });

/** Sign a refresh JWT (stored hashed server-side for revocation). */
const signRefreshToken = (id, type) =>
  jwt.sign({ id: String(id), type }, config.jwt.refreshSecret, { expiresIn: config.jwt.refreshExpire });

/** Verify a refresh JWT. */
const verifyRefreshToken = (token) => jwt.verify(token, config.jwt.refreshSecret);

/** Set auth cookies (HttpOnly, Secure in prod, SameSite configurable). */
const setAuthCookies = (res, accessToken, refreshToken) => {
  const base = {
    httpOnly: true,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite,
    path: "/",
  };
  res.cookie("zevora_access", accessToken, { ...base, maxAge: 15 * 60 * 1000 });
  res.cookie("zevora_refresh", refreshToken, { ...base, maxAge: 7 * 24 * 60 * 60 * 1000 });
};

/** Clear auth cookies. */
const clearAuthCookies = (res) => {
  res.clearCookie("zevora_access", { httpOnly: true, path: "/" });
  res.clearCookie("zevora_refresh", { httpOnly: true, path: "/" });
};

module.exports = {
  hashToken, generateToken, signAccessToken, signRefreshToken,
  verifyRefreshToken, setAuthCookies, clearAuthCookies,
};
