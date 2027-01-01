# Imagem de produção: a API entrega também o front já compilado, no mesmo endereço.
# No desenvolvimento, use o docker-compose.yml.
FROM node:24-slim AS front
WORKDIR /front
COPY front/package.json front/package-lock.json ./
RUN npm ci
COPY front .
RUN npm run build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production PASTA_DO_FRONT=/app/front
COPY api/package.json api/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY api/src src
COPY --from=front /front/dist front
USER node
CMD ["node", "src/servidor.ts"]
