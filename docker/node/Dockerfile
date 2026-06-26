FROM node:20-bookworm-slim

WORKDIR /app/shared/react-catalog

COPY shared/react-catalog/package*.json ./
RUN npm ci || npm install

COPY shared/react-catalog/ ./

CMD ["node", "dist/ssr-server.js"]
