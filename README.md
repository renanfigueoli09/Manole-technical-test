# Task Manager — Fullstack

Aplicação de gerenciamento de tarefas com **NestJS** (backend), **Next.js** (frontend), **PostgreSQL** e infraestrutura completa com Docker e CI/CD via GitHub Actions.

---

## Índice

- [Visão Geral](#visão-geral)
- [Stack Tecnológica](#stack-tecnológica)
- [Como Rodar o Projeto](#como-rodar-o-projeto)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Endpoints da API](#endpoints-da-api)
- [Autenticação JWT](#autenticação-jwt)
- [Testes](#testes)
- [Docker](#docker)
- [CI/CD](#cicd)
- [Decisões Técnicas](#decisões-técnicas)
- [Respostas Conceituais](#respostas-conceituais)
- [O que Melhoraria com Mais Tempo](#o-que-melhoraria-com-mais-tempo)

---

## Visão Geral

| Serviço   | Tecnologia              | Porta |
|-----------|-------------------------|-------|
| Backend   | NestJS + TypeORM        | 3001  |
| Frontend  | Next.js App Router      | 3000  |
| Banco     | PostgreSQL              | 5432  |
| Docs      | Swagger UI              | 3001/api/docs |

---


## Como Rodar o Projeto

### Pré-requisitos

- Docker e Docker Compose instalados
- Portas `3000`, `3001` e `5432` livres

### Rodar local com Docker (modo desenvolvimento)

```bash
docker-compose up --build

```

Acesse:

| Serviço   | URL                              |
|-----------|----------------------------------|
| Frontend  | http://localhost:3000            |
| API       | http://localhost:3001/api        |
| Swagger   | http://localhost:3001/swagger  |
| PostgreSQL| localhost:5432                   |

**Credenciais padrão:** `CLIENT_ID=my-client-id` / `CLIENT_SECRET=my-super-secret-key`

---

### Fluxo de desenvolvimento com hot-reload

```bash
# Sobe tudo em background
docker-compose up --build -d

# Acompanha os logs em tempo real
docker-compose logs -f

# Acompanha apenas o backend
docker-compose logs -f backend

# Acompanha apenas o frontend
docker-compose logs -f frontend

# Para tudo
docker-compose down

# Para tudo e remove os volumes (reset completo do banco)
docker-compose down -v
```

Ao editar qualquer arquivo em `backend/src/` ou `frontend/app/`, `frontend/components/`, etc., a mudança é detectada automaticamente — sem precisar reiniciar o Docker.

---

### Migrations e Seed (dentro do container)

```bash
# Rodar migrations
docker-compose exec backend npm run migration:run

# Popular banco com dados de exemplo
docker-compose exec backend npm run seed

# Acessar o banco diretamente
docker-compose exec postgres psql -U postgres -d taskmanager
```

---

### Rodar os testes (dentro do container)

```bash
# Testes do backend (Jest)
docker-compose exec backend npm test

# Testes do frontend (Vitest)
docker-compose exec frontend npm test
```

---

### Modo Produção (imagens otimizadas)

Para build de produção com imagens multi-stage otimizadas:

```bash
docker-compose -f docker-compose.prod.yml up --build
```

---


## Testes

### Backend (Jest)

```bash
# Dentro do container
docker-compose exec backend npm test

# Ou diretamente (fora do Docker)
cd backend && npm test
```

### Frontend (Vitest)

```bash
# Dentro do container
docker-compose exec frontend npm test

# Ou diretamente (fora do Docker)
cd frontend && npm test
```