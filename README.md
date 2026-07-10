<NexusHR AI>

    The AI-Native HR Operating System

    ────────────────────────────────────────

    A unified platform that reimagines
    human resources through artificial
    intelligence — from talent acquisition
    to performance management, employee
    engagement to workforce analytics.

</NexusHR AI>

---

## Overview

NexusHR AI is an open-core, AI-native HR operating system built
for the modern workforce. It orchestrates the entire employee
lifecycle with intelligent agents, real-time analytics, and
seamless integrations — all running on a modular monorepo
architecture.

### Architecture

```
nexushr/
├── apps/
│   ├── backend/        # NestJS API gateway & microservices
│   ├── frontend/       # Next.js web application
│   └── docs/           # Documentation portal (Next.js)
├── packages/
│   ├── ai/             # AI/ML agent orchestration & models
│   ├── config/         # Shared ESLint, TypeScript configs
│   ├── shared/         # Common types, utilities, constants
│   └── ui/             # Design system component library
├── docker/             # Docker Compose & container configs
├── scripts/            # Development & CI helper scripts
└── tests/              # End-to-end & integration tests
```

### Key Capabilities

- **AI-Powered Talent Acquisition** — Intelligent job matching,
  automated screening, and predictive candidate scoring.
- **Smart Performance Management** — Continuous feedback loops,
  OKR tracking, and AI-generated performance insights.
- **Employee Engagement Engine** — Real-time sentiment analysis,
  pulse surveys, and personalised growth recommendations.
- **Workforce Analytics** — Predictive churn modelling, skills
  gap analysis, and organisational network mapping.
- **Automated Workflows** — Configurable HR workflows with
  AI-driven decision nodes and Slack/email integrations.

---

## Getting Started

### Prerequisites

- **Node.js** >= 20.0.0
- **npm** >= 10.0.0
- **Docker** & **Docker Compose** (for local infrastructure)
- **Turborepo** (installed automatically via npm workspaces)

### Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.example .env

# 3. Start infrastructure (PostgreSQL, Redis)
docker compose up -d

# 4. Run database migrations
npm run dev:migrate

# 5. Start all applications in development mode
npm run dev
```

### Available Commands

| Command              | Description                          |
| -------------------- | ------------------------------------ |
| `npm run dev`        | Start all apps in dev mode           |
| `npm run build`      | Build all packages and apps          |
| `npm run lint`       | Run ESLint across monorepo           |
| `npm run lint:fix`   | Auto-fix lint issues                 |
| `npm run test`       | Run all tests                        |
| `npm run test:e2e`   | Run end-to-end tests                 |
| `npm run format`     | Format all files with Prettier       |
| `npm run format:check`| Check formatting without changes    |
| `npm run typecheck`  | Run TypeScript type checking         |
| `npm run clean`      | Clean all build artifacts            |

---

## Technology Stack

| Layer       | Technology                           |
| ----------- | ------------------------------------ |
| Frontend    | Next.js 14, React 18, Tailwind CSS   |
| Backend     | NestJS, GraphQL, REST, WebSockets    |
| Database    | PostgreSQL 16, Prisma ORM            |
| Cache       | Redis 7                              |
| AI/ML       | LangChain, OpenAI, Anthropic         |
| Queue       | BullMQ (Redis-backed)                |
| Auth        | NextAuth.js, JWT, OAuth 2.0          |
| Payments    | Stripe                               |
| Email       | Resend                               |
| Monitoring  | Sentry, OpenTelemetry                |
| CI/CD       | GitHub Actions                       |
| Container   | Docker, Docker Compose               |

---

## Development

### Environment Variables

All required environment variables are documented in `.env.example`.
Copy to `.env` and fill in the values before running the application.

### Workspace Commands

```bash
# Run a command in a specific workspace
npm run dev -w apps/frontend
npm run test -w packages/shared

# Add a dependency to a specific workspace
npm install zod -w packages/shared
npm install -D @types/react -w packages/ui
```

### Database

```bash
# Run migrations
npm run db:migrate -w apps/backend

# Seed development data
npm run db:seed -w apps/backend

# Open Prisma Studio
npm run db:studio -w apps/backend
```

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/my-feature`)
3. Commit using conventional commits (`feat:`, `fix:`, `chore:`, etc.)
4. Push and open a Pull Request

Please read the [contributing guidelines](CONTRIBUTING.md) before
submitting changes.

---

## License

This project is licensed under the [MIT License](LICENSE).

---

*Built with AI, for people.*
