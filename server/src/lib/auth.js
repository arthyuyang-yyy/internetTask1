const crypto = require("node:crypto");
const { promisify } = require("node:util");
const { HttpError } = require("../middleware/errors");
const prisma = require("../db/prisma");

const pbkdf2 = promisify(crypto.pbkdf2);
const iterations = 210000;
const keyLength = 32;
const tokenLifetimeSeconds = 60 * 60 * 8;
const secret = process.env.JWT_SECRET || "local-development-only-change-me";

function encode(value) {
  return Buffer.from(value).toString("base64url");
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("base64url");
  const key = await pbkdf2(password, salt, iterations, keyLength, "sha256");
  return `pbkdf2$${iterations}$${salt}$${key.toString("base64url")}`;
}

async function verifyPassword(password, encoded) {
  const [algorithm, count, salt, expected] = String(encoded || "").split("$");
  if (algorithm !== "pbkdf2" || !/^\d+$/.test(count || "") || !salt || !expected) return false;
  const actual = await pbkdf2(password, salt, Number(count), keyLength, "sha256");
  const expectedBuffer = Buffer.from(expected, "base64url");
  return expectedBuffer.length === actual.length && crypto.timingSafeEqual(expectedBuffer, actual);
}

function signToken(user) {
  const header = encode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = encode(JSON.stringify({ sub: String(user.id), username: user.username, role: user.role, exp: Math.floor(Date.now() / 1000) + tokenLifetimeSeconds }));
  const input = `${header}.${payload}`;
  const signature = crypto.createHmac("sha256", secret).update(input).digest("base64url");
  return `${input}.${signature}`;
}

function verifyToken(token) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) return null;
  const input = `${parts[0]}.${parts[1]}`;
  const expected = crypto.createHmac("sha256", secret).update(input).digest();
  const actual = Buffer.from(parts[2], "base64url");
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    if (!payload.sub || !payload.username || !payload.role || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    return { id: Number(payload.sub), username: payload.username, role: payload.role };
  } catch {
    return null;
  }
}

async function requireAuth(req, _res, next) {
  const authorization = req.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  const tokenUser = verifyToken(token);
  if (!tokenUser) return next(new HttpError(401, "请先登录后再操作。", "UNAUTHORIZED"));
  const user = await prisma.user.findUnique({
    where: { id: tokenUser.id },
    select: { id: true, username: true, role: true },
  });
  if (!user) return next(new HttpError(401, "账号不存在，请重新登录。", "UNAUTHORIZED"));
  req.user = user;
  next();
}

function requireAdmin(req, _res, next) {
  if (req.user?.role !== "ADMIN") return next(new HttpError(403, "该操作仅管理员可用。", "FORBIDDEN"));
  next();
}

module.exports = { hashPassword, verifyPassword, signToken, requireAuth, requireAdmin };
