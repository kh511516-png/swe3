FROM node:22-bookworm-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

COPY backend/package*.json ./backend/

WORKDIR /app/backend

RUN npm ci

WORKDIR /app

COPY . .

EXPOSE 3000

CMD ["npm", "--prefix", "backend", "start"]