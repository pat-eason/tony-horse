FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html ./
COPY src ./src
COPY server ./server
COPY test ./test
COPY tools/files.mjs ./tools/files.mjs
COPY public ./public
RUN npm test && npm run build -- --base=/tony-horse/

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
COPY server ./server
USER node
EXPOSE 80
CMD ["node", "server/index.js"]
