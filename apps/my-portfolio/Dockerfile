# -----------------------------------------------------------
# Stage 1: Build the Vue app with Nx
# -----------------------------------------------------------
FROM docker.io/node:20-alpine AS builder

WORKDIR /workspace

# Install dependencies first (layer caching)
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# Copy source needed for the build
COPY nx.json tsconfig.base.json ./
COPY apps/my-portfolio/ apps/my-portfolio/
COPY libs/ libs/

# Build the project
RUN npx nx build my-portfolio --configuration=production

# -----------------------------------------------------------
# Stage 2: Serve with nginx
# -----------------------------------------------------------
FROM docker.io/nginx:stable-alpine

COPY apps/my-portfolio/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /workspace/dist/apps/my-portfolio /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
