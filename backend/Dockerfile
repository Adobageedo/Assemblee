FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .

# Build TypeScript
RUN npm run build

# Copy SQL schema file to dist folder
RUN mkdir -p dist/database && cp src/database/schema.sql dist/database/

EXPOSE 3001
CMD ["npm", "run", "dev"]