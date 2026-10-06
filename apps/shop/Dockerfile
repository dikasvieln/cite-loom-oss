# -----------------------------------------------------------
# Stage 1: Build the Angular SSR app with Nx
# -----------------------------------------------------------
FROM docker.io/node:20-alpine AS builder

WORKDIR /workspace

# Install dependencies first (layer caching)
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# Copy source needed for the build
COPY nx.json tsconfig.base.json ./
COPY apps/shop/ apps/shop/
COPY libs/ libs/

# Build the project
RUN npx nx build shop --configuration=production

# -----------------------------------------------------------
# Stage 2: Run the SSR server
# -----------------------------------------------------------
FROM docker.io/node:20-alpine

ENV HOST=0.0.0.0
ENV PORT=4000

WORKDIR /app

# Copy the SSR build output
COPY --from=builder /workspace/dist/apps/shop ./

# Install production dependencies for the SSR server
RUN npm --omit=dev -f install 2>/dev/null || true

EXPOSE 4000
CMD ["node", "server/server.mjs"]
