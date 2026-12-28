FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production NODE_NO_WARNINGS=1 DATA_DIR=/data PORT=8127
COPY package.json ./
COPY server ./server
COPY public ./public
EXPOSE 8127
CMD ["node", "server/server.js"]
