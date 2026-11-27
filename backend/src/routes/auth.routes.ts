import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";
import { authMiddleware, type AuthRequest } from "../middlewares/auth";
import { fail } from "../utils/http";

const router = Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const publicUser = { id: true, name: true, email: true } as const;

router.post("/register", async (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");

  if (!name || !email || !password) {
    return fail(res, 400, "Nome, e-mail e senha são obrigatórios.");
  }
  if (name.length > 60) {
    return fail(res, 400, "O nome deve ter no máximo 60 caracteres.");
  }
  if (!EMAIL_REGEX.test(email)) {
    return fail(res, 400, "Informe um e-mail válido.");
  }
  if (password.length < 6) {
    return fail(res, 400, "A senha deve ter pelo menos 6 caracteres.");
  }

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    return fail(res, 400, "Este e-mail já está cadastrado.");
  }

  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: hash },
    select: publicUser,
  });

  res.status(201).json(user);
});

router.post("/login", async (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");

  if (!email || !password) {
    return fail(res, 400, "Informe e-mail e senha.");
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return fail(res, 401, "E-mail ou senha incorretos.");
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: "1d" });

  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

router.get("/me", authMiddleware, async (req: AuthRequest, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: publicUser,
  });

  if (!user) {
    return fail(res, 404, "Usuário não encontrado.");
  }

  res.json(user);
});

export default router;
