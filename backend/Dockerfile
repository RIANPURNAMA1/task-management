# ── Stage 1: deps ──────────────────────────────────────────────
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

# ── Stage 2: runtime ───────────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app

# Non-root user untuk keamanan
RUN addgroup -S cicle && adduser -S cicle -G cicle

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Hapus .env bawaan — akan di-inject via docker-compose env
RUN rm -f .env

USER cicle
EXPOSE 5000

HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=3 \
  CMD wget -qO- http://localhost:5000/health || exit 1

CMD ["node", "src/index.js"]
