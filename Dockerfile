# syntax=docker/dockerfile:1
# 基础镜像以 digest 固定，保留可读 tag；digest 保证内容不可变。由 Dependabot 创建 PR 更新，所需检查通过后合并
FROM node:26.15.0-slim@sha256:d1bc497dd8ceb2b022365a924f667bca16d1cfe64079911ede70f426a8346818 AS build
ARG NPM_REGISTRY=https://registry.npmmirror.com
ENV npm_config_registry=${NPM_REGISTRY}
WORKDIR /app
RUN npm install --global pnpm@12.29.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch
COPY . .
RUN pnpm install --offline --frozen-lockfile
ARG SITE_URL=https://ryanliu.cn
ARG PUBLIC_SHOW_ICP=true
ENV SITE_URL=${SITE_URL}
ENV PUBLIC_SHOW_ICP=${PUBLIC_SHOW_ICP}
RUN pnpm build

FROM caddy:2.11.9@sha256:ba5419d52b77fc3e52d78418342ed27f009d9d36dbae790d12a5dfbbde1b4ab7 AS runtime
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
USER 82:82
