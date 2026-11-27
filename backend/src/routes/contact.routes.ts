import { Router, type Response } from "express";
import { prisma } from "../lib/prisma";
import { authMiddleware, type AuthRequest } from "../middlewares/auth";
import { fail, parseId } from "../utils/http";

const router = Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ContactData {
  name: string;
  phone: string;
  email: string | null;
  company: string | null;
  notes: string | null;
  favorite: boolean;
}

function optional(value: unknown) {
  const text = String(value ?? "").trim();
  return text === "" ? null : text;
}

function validateContact(body: Record<string, unknown> | undefined): { data?: ContactData; error?: string } {
  const name = String(body?.name ?? "").trim();
  const phone = String(body?.phone ?? "").trim();
  const email = optional(body?.email);
  const company = optional(body?.company);
  const notes = optional(body?.notes);
  const favorite = body?.favorite === true;

  if (!name) return { error: "O nome do contato é obrigatório." };
  if (name.length > 80) return { error: "O nome deve ter no máximo 80 caracteres." };
  if (!phone) return { error: "O telefone do contato é obrigatório." };

  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) {
    return { error: "Informe um telefone válido, com 8 a 15 dígitos." };
  }
  if (email && !EMAIL_REGEX.test(email)) return { error: "O e-mail informado é inválido." };
  if (company && company.length > 80) return { error: "A empresa deve ter no máximo 80 caracteres." };
  if (notes && notes.length > 500) return { error: "As observações devem ter no máximo 500 caracteres." };

  return { data: { name, phone, email: email?.toLowerCase() ?? null, company, notes, favorite } };
}

async function findOwnedContact(req: AuthRequest, res: Response, action: string) {
  const id = parseId(req.params.id);
  if (!id) {
    fail(res, 400, "ID de contato inválido.");
    return null;
  }

  const contact = await prisma.contact.findUnique({ where: { id } });
  if (!contact) {
    fail(res, 404, "Contato não encontrado.");
    return null;
  }

  if (contact.ownerId !== req.userId) {
    fail(res, 403, `Você não tem permissão para ${action} este contato.`);
    return null;
  }

  return contact;
}

router.use(authMiddleware);

router.get("/", async (req: AuthRequest, res) => {
  const contacts = await prisma.contact.findMany({
    where: { ownerId: req.userId },
    orderBy: { name: "asc" },
  });

  res.json(contacts);
});

router.get("/:id", async (req: AuthRequest, res) => {
  const contact = await findOwnedContact(req, res, "visualizar");
  if (!contact) return;

  res.json(contact);
});

router.post("/", async (req: AuthRequest, res) => {
  const { data, error } = validateContact(req.body);
  if (!data) return fail(res, 400, error!);

  const contact = await prisma.contact.create({
    data: { ...data, ownerId: req.userId! },
  });

  res.status(201).json(contact);
});

router.put("/:id", async (req: AuthRequest, res) => {
  const contact = await findOwnedContact(req, res, "editar");
  if (!contact) return;

  const { data, error } = validateContact(req.body);
  if (!data) return fail(res, 400, error!);

  const updated = await prisma.contact.update({
    where: { id: contact.id },
    data,
  });

  res.json(updated);
});

router.patch("/:id/favorite", async (req: AuthRequest, res) => {
  const contact = await findOwnedContact(req, res, "editar");
  if (!contact) return;

  const updated = await prisma.contact.update({
    where: { id: contact.id },
    data: { favorite: !contact.favorite },
  });

  res.json(updated);
});

router.delete("/:id", async (req: AuthRequest, res) => {
  const contact = await findOwnedContact(req, res, "excluir");
  if (!contact) return;

  await prisma.contact.delete({ where: { id: contact.id } });

  res.json({ message: "Contato excluído com sucesso." });
});

export default router;
