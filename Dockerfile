FROM node:20-slim

# Install system dependencies needed for compiling better-sqlite3 (native build tools) and Prisma
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    openssl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install all dependencies (including devDependencies to compile Next.js)
RUN npm install

# Copy application files
COPY . .

# Generate Prisma Client code
RUN npx prisma generate

# Build Next.js site
RUN npm run build

# Expose server port
EXPOSE 3000
ENV PORT=3000
ENV NODE_ENV=production

# Start command (runs prisma db push and then next start)
CMD ["npm", "run", "start"]
