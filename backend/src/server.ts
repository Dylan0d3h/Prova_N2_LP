import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import contactRoutes from "./routes/contact.routes";
import { fail } from "./utils/http";

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET não definido. Crie o arquivo .env a partir do .env.example.");
  process.exit(1);
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "API da Agenda de Contatos em funcionamento." });
});

app.use(authRoutes);
app.use("/contacts", contactRoutes);

app.use((_req, res) => {
  fail(res, 404, "Rota não encontrada.");
});

app.use((err: Error & { type?: string }, _req: Request, res: Response, _next: NextFunction) => {
  if (err.type === "entity.parse.failed") {
    return fail(res, 400, "O corpo da requisição não é um JSON válido.");
  }
  console.error(err);
  fail(res, 500, "Erro interno do servidor. Tente novamente mais tarde.");
});

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});
