# Agenda de Contatos

Aplicação full-stack para organizar contatos pessoais. Cada usuário cria sua conta, faz login e gerencia a própria agenda: cadastra, lista, busca, edita, favorita e exclui contatos. Um usuário nunca enxerga nem altera os contatos de outro.

- **Back-end:** Node.js, Express, TypeScript, Prisma ORM, SQLite, JWT e bcryptjs
- **Front-end:** React, TypeScript, Vite e React Router

## Estrutura

```
agenda-contatos/
├── backend/
│   ├── prisma/schema.prisma
│   ├── prisma.config.ts
│   ├── .env.example
│   └── src/
│       ├── server.ts
│       ├── lib/prisma.ts
│       ├── middlewares/auth.ts
│       ├── routes/auth.routes.ts
│       ├── routes/contact.routes.ts
│       └── utils/http.ts
└── frontend/
    ├── .env.example
    └── src/
        ├── components/   Header, ContactCard, ContactForm, Field, Alert, Avatar, Loading, ProtectedRoute, GuestRoute
        ├── context/      AuthContext
        ├── pages/        Login, Register, Contacts, NewContact, EditContact, NotFound
        ├── services/     api, authService, contactService
        ├── utils/        format
        └── types.ts
```

## Modelagem

| Model     | Campos principais                                                        |
|-----------|--------------------------------------------------------------------------|
| `User`    | id, name, email (único), password (hash bcrypt), createdAt               |
| `Contact` | id, name, phone, email?, company?, notes?, favorite, createdAt, updatedAt, ownerId |

Relacionamento **1:N**: um `User` possui vários `Contact` (`Contact.ownerId → User.id`, exclusão em cascata).

## Como rodar

Pré-requisito: Node.js 20 ou superior.

### 1. Back-end

```bash
cd backend
npm install
cp .env.example .env
npm run setup
npm run dev
```

No Windows (PowerShell/CMD), troque `cp .env.example .env` por `copy .env.example .env`.

- Edite o `.env` e defina um valor próprio para `JWT_SECRET`.
- `npm run setup` cria o banco SQLite (`dev.db`) com as migrations e gera o Prisma Client na pasta `generated`.
- A API sobe em `http://localhost:3000`.

### 2. Front-end

Em outro terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Acesse `http://localhost:5173`, crie uma conta e faça login.

## Variáveis de ambiente

### backend/.env

| Variável       | Descrição                                   | Exemplo                  |
|----------------|---------------------------------------------|--------------------------|
| `DATABASE_URL` | Caminho do banco SQLite                     | `file:./dev.db`          |
| `JWT_SECRET`   | Segredo usado para assinar os tokens JWT    | um texto longo aleatório |
| `PORT`         | Porta da API                                | `3000`                   |
| `CORS_ORIGIN`  | Endereço do front-end autorizado no CORS    | `http://localhost:5173`  |

### frontend/.env

| Variável       | Descrição         | Exemplo                 |
|----------------|-------------------|-------------------------|
| `VITE_API_URL` | URL base da API   | `http://localhost:3000` |

Os arquivos `.env` não são versionados; use os `.env.example` como modelo.

## Rotas da API

| Método | Caminho                   | Protegida | Descrição                                   |
|--------|---------------------------|-----------|---------------------------------------------|
| POST   | `/register`               | Não       | Cadastra um usuário                         |
| POST   | `/login`                  | Não       | Autentica e retorna `{ token, user }`       |
| GET    | `/me`                     | Sim       | Dados do usuário logado                     |
| GET    | `/contacts`               | Sim       | Lista os contatos do usuário logado         |
| GET    | `/contacts/:id`           | Sim       | Busca um contato (apenas do dono)           |
| POST   | `/contacts`               | Sim       | Cria um contato                             |
| PUT    | `/contacts/:id`           | Sim       | Edita um contato (apenas do dono)           |
| PATCH  | `/contacts/:id/favorite`  | Sim       | Marca/desmarca como favorito (apenas do dono) |
| DELETE | `/contacts/:id`           | Sim       | Exclui um contato (apenas do dono)          |

Rotas protegidas exigem o header `Authorization: Bearer <token>`.

### Exemplo de corpo para criar/editar contato

```json
{
  "name": "Maria Oliveira",
  "phone": "(11) 98765-4321",
  "email": "maria@exemplo.com",
  "company": "TechSul",
  "notes": "Aniversário em 12/03",
  "favorite": false
}
```

### Status HTTP utilizados

| Status | Quando                                                              |
|--------|---------------------------------------------------------------------|
| 200    | Consulta, edição ou exclusão realizada                              |
| 201    | Usuário ou contato criado                                           |
| 400    | Dados inválidos, campos obrigatórios ausentes ou e-mail já cadastrado |
| 401    | Credenciais incorretas, token ausente, inválido ou expirado         |
| 403    | Tentativa de acessar, editar ou excluir contato de outro usuário    |
| 404    | Contato, usuário ou rota não encontrados                            |

Erros sempre retornam no formato `{ "error": "mensagem" }`. A senha (e o hash) nunca é devolvida em nenhuma resposta.

## Páginas do front-end

| Rota                    | Acesso    | Descrição                                          |
|-------------------------|-----------|----------------------------------------------------|
| `/login`                | Pública   | Login                                              |
| `/cadastro`             | Pública   | Criação de conta                                   |
| `/contatos`             | Protegida | Lista agrupada por letra, busca, filtro de favoritos, favoritar e excluir |
| `/contatos/novo`        | Protegida | Cadastro de contato                                |
| `/contatos/:id/editar`  | Protegida | Edição de contato                                  |

Quem acessa uma página protegida sem estar logado é redirecionado para `/login`. O token fica no `localStorage` e é enviado automaticamente pelo `services/api.ts` em todas as requisições. Todas as telas tratam os estados de carregamento, sucesso e erro, exibindo as mensagens retornadas pela API.
