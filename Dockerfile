FROM node:22-alpine

WORKDIR /app

# Сначала зависимости: этот слой берётся из кеша, пока не изменится package.json
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# Папка для базы, доступная обычному пользователю node
RUN mkdir -p data && chown node:node data
USER node

EXPOSE 3000
CMD ["npm", "start"]
