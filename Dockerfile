FROM node:22-alpine AS base
ARG VERSION

FROM base AS builder

RUN apk add --no-cache libc6-compat

WORKDIR /remio-home

# 与本地使用同一个 pnpm 版本。只改源码时可以复用依赖层。
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install -g "$(node -p 'require("./package.json").packageManager')" && pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build

FROM base AS runner
WORKDIR /remio-home

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

RUN mkdir .next
RUN chown nextjs:nodejs .next

ENV CONFIG_DIR=/remio-home/config NODE_ENV=production IS_DOCKER=1 VERSION=${VERSION}

COPY --from=builder /remio-home/public ./public
COPY --from=builder --chown=nextjs:nodejs /remio-home/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /remio-home/.next/static ./.next/static

USER nextjs

CMD ["node", "server.js"]
