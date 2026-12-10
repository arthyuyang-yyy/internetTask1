const express = require("express");
const prisma = require("../db/prisma");
const { HttpError } = require("../middleware/errors");
const { hashPassword, verifyPassword, signToken, requireAuth } = require("../lib/auth");

const router = express.Router();

function readCredentials(body) {
  const studentId = typeof body?.studentId === "string" ? body.studentId.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!/^[A-Za-z0-9_-]{3,32}$/.test(studentId)) throw new HttpError(400, "学号需为 3 到 32 位字母、数字或短横线。", "INVALID_STUDENT_ID");
  if (password.length < 8 || password.length > 72) throw new HttpError(400, "密码长度需为 8 到 72 个字符。", "INVALID_PASSWORD");
  return { studentId, password };
}

router.post("/register", async (req, res) => {
  const { studentId, password } = readCredentials(req.body);
  if (await prisma.user.findUnique({ where: { username: studentId } })) {
    throw new HttpError(409, "这个学号已经注册。", "STUDENT_ID_EXISTS");
  }
  const user = await prisma.user.create({
    data: { username: studentId, passwordHash: await hashPassword(password), role: "STUDENT" },
    select: { id: true, username: true, role: true },
  });
  res.status(201).json({ token: signToken(user), user: { studentId: user.username, role: user.role } });
});

router.post("/login", async (req, res) => {
  const studentId = typeof req.body?.studentId === "string" ? req.body.studentId.trim() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!studentId || !password) throw new HttpError(400, "请输入学号和密码。", "MISSING_CREDENTIALS");
  const user = await prisma.user.findUnique({ where: { username: studentId } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new HttpError(401, "学号或密码错误。", "INVALID_CREDENTIALS");
  }
  res.json({ token: signToken(user), user: { studentId: user.username, role: user.role } });
});

router.get("/me", requireAuth, async (req, res) => {
  res.json({ studentId: req.user.username, role: req.user.role });
});

module.exports = router;
