# -----------------------------------------------------------
# Stage 1: Build the Express API with Nx
# -----------------------------------------------------------
FROM docker.io/node:20-alpine AS builder

WORKDIR /workspace

# Install dependencies first (layer caching)
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# Copy source needed for the build
COPY nx.json tsconfig.base.json eslint.config.mjs ./
COPY apps/api/ apps/api/
COPY libs/ libs/
COPY packages/ packages/

# Build the project
RUN npx nx build api --configuration=production

# -----------------------------------------------------------
# Stage 2: Run the API server
# -----------------------------------------------------------
FROM docker.io/node:20-alpine

ENV HOST=0.0.0.0
ENV PORT=3333

WORKDIR /app

# Copy the build output (esbuild outputs to apps/api/dist)
COPY --from=builder /workspace/apps/api/dist .

# Install production dependencies
RUN npm --omit=dev -f install

EXPOSE 3333
CMD ["node", "main.js"]
