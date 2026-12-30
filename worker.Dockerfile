FROM node:22-alpine AS base

# Upgrade packages to patch vulnerabilities
RUN apk update && apk upgrade --no-cache

WORKDIR /app
ENV NODE_OPTIONS="--no-deprecation"

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm ci

# Copy prisma schema and generate client
COPY prisma ./prisma
RUN npx prisma generate

# Copy source code
COPY . .

CMD ["npx", "tsx", "workers/email.ts"]
