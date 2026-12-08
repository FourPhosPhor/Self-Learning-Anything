FROM node:20-alpine
WORKDIR /app
COPY package.json tsconfig.json ./
RUN npm install --omit=dev
COPY server ./server
COPY public ./public
COPY packs ./packs
RUN mkdir -p /app/data
EXPOSE 3789
ENV HOST=0.0.0.0
ENV PORT=3789
CMD ["npx", "tsx", "server/index.ts"]
