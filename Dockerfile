# STAGE 1: Build React
FROM node:18-alpine as build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# STAGE 2: Setup Node Backend
FROM node:18-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm install --production
COPY backend/ ./

# Create uploads directory for Multer permissions
RUN mkdir uploads

# Copy built React files to backend public folder
COPY --from=build /app/frontend/dist ./dist

EXPOSE 3000
CMD ["node", "server.js"]