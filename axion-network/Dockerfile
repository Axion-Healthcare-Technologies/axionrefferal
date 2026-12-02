FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
FROM node:22-slim
WORKDIR /app
ENV HOST=0.0.0.0 PORT=4321 TURSO_DATABASE_URL=file:/data/axion.db NODE_ENV=production
COPY --from=build /app/package*.json ./
RUN npm install --omit=dev
COPY --from=build /app/dist ./dist
VOLUME /data
EXPOSE 4321
CMD ["node", "dist/server/entry.mjs"]
