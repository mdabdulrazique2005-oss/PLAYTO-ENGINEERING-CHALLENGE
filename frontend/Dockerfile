# Use Node alpine
FROM node:18-alpine

# Set work directory
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy project
COPY . .

# Expose port
EXPOSE 5173

# Run dev server with host flag to expose to network
CMD ["npm", "run", "dev", "--", "--host"]
