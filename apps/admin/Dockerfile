# Multi-stage Dockerfile for Admin Frontend (Vite + Nginx)
FROM node:20-alpine AS builder

WORKDIR /app
ENV PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false

# Copy root workspace configs, .npmrc, and package manifests
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json .npmrc ./
COPY apps/admin/package.json apps/admin/
COPY apps/api/package.json apps/api/
COPY apps/review-center/package.json apps/review-center/
COPY packages/ui/package.json packages/ui/

# Install pnpm globally
RUN npm install -g pnpm@11.20.0
RUN pnpm install --frozen-lockfile

# Copy shared packages and admin source files
COPY packages/ui ./packages/ui
COPY apps/admin ./apps/admin

# Build static Vite assets
WORKDIR /app/apps/admin
ENV VITE_API_URL=/api
RUN pnpm build

# Serve compiled static assets via Nginx
FROM nginx:alpine AS runner

COPY --from=builder /app/apps/admin/dist /usr/share/nginx/html
COPY apps/admin/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
