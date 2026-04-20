# frontend/Dockerfile
# ============================================================================
# ELSA Frontend Docker Image
# Optimized for Vite + React development/preview
# ============================================================================

FROM node:20-slim

# Set working directory
WORKDIR /app

# Install system dependencies (needed for some node modules)
RUN apt-get update && apt-get install -y \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy package files first for better caching
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the frontend application
COPY . .

# Expose the Vite dev port
EXPOSE 5173

# The command to run the dev server, allowing connections from outside the container
# --host is crucial to allow access from the external network
CMD ["npm", "run", "dev", "--", "--host"]
