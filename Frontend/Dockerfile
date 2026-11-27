# syntax=docker/dockerfile:1
FROM node:22-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
COPY Frontend/package.json Frontend/
RUN npm ci --workspace=@avio/frontend

FROM node:22-alpine AS build
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/package.json ./package.json
COPY --from=deps /app/Frontend/package.json ./Frontend/package.json
COPY Frontend ./Frontend
ARG NEXT_PUBLIC_SITE_URL=https://avionflightreservation.com
# Build-time placeholder only (pages are force-dynamic). Runtime uses compose API_INTERNAL_URL.
ARG API_INTERNAL_URL=http://127.0.0.1:4100
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    API_INTERNAL_URL=$API_INTERNAL_URL \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production
WORKDIR /app/Frontend
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3100 \
    HOSTNAME=0.0.0.0
RUN apk add --no-cache libc6-compat \
  && addgroup -S nodejs && adduser -S nextjs -G nodejs
COPY --from=build /app/Frontend/public ./Frontend/public
COPY --from=build --chown=nextjs:nodejs /app/Frontend/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/Frontend/.next/static ./Frontend/.next/static
USER nextjs
EXPOSE 3100
CMD ["sh", "-c", "if [ -f Frontend/server.js ]; then exec node Frontend/server.js; else exec node server.js; fi"]
