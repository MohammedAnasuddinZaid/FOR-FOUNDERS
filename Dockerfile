FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app
COPY package.json package-lock.json turbo.json ./

FROM base AS deps
COPY apps/backend/package.json ./apps/backend/
COPY apps/frontend/package.json ./apps/frontend/
COPY packages/ai/package.json ./packages/ai/
COPY packages/config/package.json ./packages/config/
COPY packages/shared/package.json ./packages/shared/
COPY packages/ui/package.json ./packages/ui/
RUN npm ci

FROM deps AS builder
COPY . .
RUN npm run build 2>/dev/null || true
RUN npx prisma generate --schema=apps/backend/prisma/schema.prisma 2>/dev/null || true
RUN npm run build

FROM base AS development
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 3000 3001
CMD ["npm", "run", "dev"]

FROM base AS production-backend
COPY --from=builder /app/apps/backend/dist ./apps/backend/dist
COPY --from=builder /app/apps/backend/prisma ./apps/backend/prisma
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
RUN cd apps/backend && npx prisma generate
EXPOSE 3001
CMD ["node", "apps/backend/dist/main"]

FROM base AS production-frontend
COPY --from=builder /app/apps/frontend/.next ./apps/frontend/.next
COPY --from=builder /app/apps/frontend/public ./apps/frontend/public
COPY --from=builder /app/apps/frontend/package.json ./apps/frontend/
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
CMD ["npm", "run", "--prefix", "apps/frontend", "start"]
