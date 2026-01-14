FROM node:24-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY tsconfig.json ./
COPY nodemon.json ./

COPY .env ./
COPY src/ ./src/

COPY app-client/ ./app-client/

EXPOSE 3000

CMD ["npm", "run", "watch"]

