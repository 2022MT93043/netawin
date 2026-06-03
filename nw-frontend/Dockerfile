# Frontend Dockerfile - Multi-stage SPA build with nginx
# ========================================================

# Stage 1: Dependencies
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci && npm cache clean --force

# Stage 2: Build
FROM node:20-alpine AS build
WORKDIR /app

# Copy dependencies
COPY --from=deps /app/node_modules ./node_modules

# Copy source code
COPY . .

# Build arguments for environment configuration
ARG VITE_API_BASE_URL=http://localhost:3001/api/v1
ARG VITE_APP_ENV=production
ARG VITE_SENTRY_DSN=""

# Set environment variables for build
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_APP_ENV=$VITE_APP_ENV
ENV VITE_SENTRY_DSN=$VITE_SENTRY_DSN

# Build application
RUN npm run build

# Stage 3: Runtime (nginx)
FROM nginx:alpine AS runtime

# Install curl for health checks
RUN apk add --no-cache curl

# Copy built application
COPY --from=build /app/dist /usr/share/nginx/html

# Copy nginx configuration for SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy security headers configuration
COPY nginx-headers.conf /etc/nginx/conf.d/headers.conf

# Create nginx cache directory
RUN mkdir -p /var/cache/nginx/static

# Set correct permissions
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx

# Run as non-root user
USER nginx

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1

# Start nginx with debug output
CMD ["nginx", "-g", "daemon off;"]
