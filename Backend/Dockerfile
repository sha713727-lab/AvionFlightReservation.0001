# syntax=docker/dockerfile:1
FROM node:22-alpine
WORKDIR /app
RUN apk add --no-cache libc6-compat \
  && addgroup -S nodejs && adduser -S avio -G nodejs \
  && mkdir -p /app/uploads && chown -R avio:nodejs /app

COPY package.json package-lock.json ./
COPY Database/package.json Database/
COPY Backend/package.json Backend/
RUN npm ci --workspace=@avio/database --workspace=@avio/backend

COPY Database ./Database
COPY Backend ./Backend
RUN chown -R avio:nodejs /app

ENV NODE_ENV=production
USER avio
EXPOSE 4100
HEALTHCHECK --interval=10s --timeout=5s --retries=30 --start-period=40s \
  CMD node -e "fetch('http://127.0.0.1:4100/api/v1/health').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
WORKDIR /app/Backend
CMD ["npx", "tsx", "src/server.ts"]
