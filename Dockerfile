# Stage 1: Build frontend
FROM node:24-alpine AS frontend-builder

WORKDIR /frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# Stage 2: Production image (run TypeScript directly with tsx)
FROM node:24-alpine AS production

WORKDIR /app

# Install all dependencies (need tsx for running TypeScript)
COPY backend/package*.json ./
RUN npm ci

# Copy backend source
COPY backend/tsconfig.json ./
COPY backend/nodemon.json ./
COPY backend/src/ ./src/

# Copy built frontend to app-client
COPY --from=frontend-builder /frontend/dist ./app-client

EXPOSE 3000

# ENV NODE_ENV=production

CMD ["npm", "run", "watch"]

