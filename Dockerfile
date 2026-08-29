# syntax=docker/dockerfile:1

# ---- Stage 1: Build ----
# Builds the Vite frontend (dist/) and bundles the Express server (dist/server.cjs)
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies (including devDependencies needed for the build)
COPY package.json ./
# Copy lockfile if present so installs are reproducible
COPY bun.lock* package-lock.json* ./
RUN npm install

# Copy source and build
COPY . .
RUN npm run build

# Prune to production-only dependencies for a slimmer runtime image
RUN npm prune --omit=dev


# ---- Stage 2: Runtime ----
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy only what is needed to run the bundled server + static assets
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json

# Run as the non-root node user shipped with the base image
USER node

EXPOSE 3000

# GEMINI_API_KEY must be supplied at runtime (docker run -e GEMINI_API_KEY=... or via compose)
CMD ["node", "dist/server.cjs"]
