FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html ./
COPY src ./src
COPY server ./server
COPY test ./test
COPY tools/files.mjs tools/licenses.mjs tools/site.mjs ./tools/
COPY site ./site
COPY public ./public
RUN npm test && SITE=/tony-horse/ npm run build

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
