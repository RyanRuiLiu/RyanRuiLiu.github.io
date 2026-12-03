FROM node:26.14.0 AS build
ARG NPM_REGISTRY=https://registry.npmmirror.com
ENV npm_config_registry=${NPM_REGISTRY}
WORKDIR /app
RUN npm install --global pnpm@12.23.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch
COPY . .
RUN pnpm install --offline --frozen-lockfile
ARG SITE_URL=https://ryanliu.cn
ARG PUBLIC_SHOW_ICP=true
ENV SITE_URL=${SITE_URL}
ENV PUBLIC_SHOW_ICP=${PUBLIC_SHOW_ICP}
RUN pnpm build

FROM caddy:2.11.9
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
