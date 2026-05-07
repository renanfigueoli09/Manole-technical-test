# Task Manager — Fullstack

Aplicação de gerenciamento de tarefas com **NestJS** (backend), **Next.js** (frontend), **PostgreSQL** e infraestrutura completa com Docker e CI/CD via GitHub Actions.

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

---


## Decisões Técnicas

**NestJS com arquitetura modular:** A estrutura em módulos (`AuthModule`, `TasksModule`) segue o princípio de responsabilidade única e facilita a escalabilidade. Cada módulo encapsula seu próprio controller, service e entidade.

**TypeORM com PostgreSQL:** Escolhido pela integração nativa com NestJS, suporte a migrations versionadas e QueryBuilder para consultas complexas (paginação + filtro em uma única query otimizada).

**JWT com client credentials:** O padrão client_id/client_secret é adequado para autenticação de aplicações (machine-to-machine), sem necessidade de gerenciar usuários. As credenciais são lidas exclusivamente do `.env` via `ConfigService`.

**Next.js App Router:** Adotado por ser o padrão moderno do Next.js 14, com suporte nativo a Server Components, layouts aninhados e melhor performance.

**Tailwind CSS com dark theme:** O sistema de design usa variáveis de cor customizadas no `tailwind.config.js`, garantindo consistência visual em todo o projeto sem CSS custom excessivo.

**Axios com interceptors:** Centraliza a injeção do Bearer token e o tratamento de 401 (redirect para login) em um único lugar, evitando repetição em cada chamada de API.

**Docker com volumes nomeados para node_modules:** Ao usar bind mounts para o código-fonte e volumes nomeados para `node_modules`, garantimos que as dependências instaladas no container (compiladas para Linux) não conflitem com as do host (macOS/Windows). Isso é uma prática essencial para hot-reload confiável em Docker.

**WATCHPACK_POLLING para HMR no Docker:** O Next.js usa `chokidar` para detectar mudanças. Dentro de containers Docker (especialmente em macOS e Windows), o sistema de notificação de arquivos nativo não propaga eventos para o container. A variável `WATCHPACK_POLLING=true` força o polling, garantindo que o HMR funcione em qualquer ambiente.

---


## Resposta do Teste

### Lógica
Implemente uma função que receba uma lista de números inteiros e retorne:
●	A soma dos números pares
●	A média dos números ímpares
●	Ignore valores inválidos (null, string, undefined)

```bash
function calculateNumbers(list) {
  let evenSum = 0;
  let oddSum = 0;
  let oddCount = 0;

  for (const item of list) {
    if (typeof item !== "number" || Number.isNaN(item)) {
      continue;
    }

    if (item % 2 === 0) {
      evenSum += item;
      continue;
    }

    oddSum += item;
    oddCount++;
  }

  return {
    evenSum,
    oddAverage: oddCount > 0 ? oddSum / oddCount : 0,
  };
}

const input = [1, 2, 3, 4, 5, "a", null];

console.log(calculateNumbers(input));
```

---


## Respostas Conceituais

### REST vs GraphQL

**REST** organiza a API em recursos (URLs) com verbos HTTP padronizados. Cada endpoint retorna uma estrutura fixa, o que pode causar over-fetching (dados desnecessários) ou under-fetching (múltiplas requisições). É simples, amplamente suportado e ideal para CRUDs diretos como este projeto.

**GraphQL** usa um único endpoint onde o cliente especifica exatamente os campos que precisa. Elimina over/under-fetching e é ideal para interfaces complexas com múltiplas entidades relacionadas. A complexidade de setup e o custo de N+1 queries mal gerenciadas são suas principais desvantagens.

### Transação em Banco de Dados

Uma transação é um conjunto de operações que deve ser executado de forma atômica — ou todas têm sucesso (commit), ou nenhuma é aplicada (rollback). Garante as propriedades ACID: **A**tomicidade, **C**onsistência, **I**solamento e **D**urabilidade. Exemplo: transferência bancária onde débito e crédito devem ocorrer juntos ou não ocorrer.

### Autenticação vs Autorização

**Autenticação** responde "quem é você?" — verifica a identidade (login, JWT, OAuth). **Autorização** responde "o que você pode fazer?" — verifica permissões após a identidade ser confirmada (roles, scopes, ACL). Neste projeto: o JWT autentica o cliente; um sistema de roles poderia autorizar acesso a recursos específicos.

### Cache: quando usar e quando evitar

**Usar cache** quando os dados mudam raramente (configurações, catálogos), quando a consulta é custosa (agregações, joins complexos) ou quando há alta frequência de leitura do mesmo dado. **Evitar cache** quando os dados mudam frequentemente e consistência imediata é crítica (saldos bancários, estoque em tempo real), quando o custo de invalidação supera o ganho, ou quando o dado é personalizado por usuário e o cache não suporta variação adequada.

---

## O que Melhoraria com Mais Tempo

Com mais tempo, as principais melhorias seriam:

**Segurança:** Implementar refresh tokens com rotação, rate limiting nos endpoints de autenticação e HTTPS forçado em produção.

**Observabilidade:** Adicionar logging estruturado (Winston/Pino), métricas com Prometheus e rastreamento distribuído com OpenTelemetry.

**Performance:** Implementar cache Redis para as listagens de tarefas, índices no banco para os campos de filtro/ordenação e paginação por cursor para grandes volumes.

**UX:** Adicionar drag-and-drop para reordenar tarefas, notificações em tempo real via WebSocket, filtros por data de criação e busca full-text.



