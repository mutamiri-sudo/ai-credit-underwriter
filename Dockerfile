# syntax=docker/dockerfile:1.6

# ---- Stage 1: Build the React app ----
FROM node:20-alpine AS web-builder
WORKDIR /app/web
COPY web/package.json web/package-lock.json* ./
RUN npm ci --no-audit --no-fund
COPY web/ ./
RUN npm run build

# ---- Stage 2: Runtime ----
FROM node:20-alpine AS runtime
WORKDIR /app

# Install only server production deps
COPY server/package.json server/package-lock.json* ./server/
RUN cd server && npm ci --omit=dev --no-audit --no-fund

# Copy server source and built web assets
COPY server/ ./server/
COPY --from=web-builder /app/web/dist ./web/dist

ENV NODE_ENV=production
ENV PORT=8787
EXPOSE 8787

WORKDIR /app/server
# Bypass the npm start script — Render/Docker inject env vars directly,
# so we don't want the --env-file flag that the dev script uses.
CMD ["node", "index.js"]
