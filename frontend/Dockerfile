FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
ENV VITE_USERS_API=http://localhost:3001
ENV VITE_EVENTS_API=http://localhost:3002
ENV VITE_RESERVATIONS_API=http://localhost:3003
ENV VITE_PAYMENTS_API=http://localhost:3004
RUN npm run build

FROM nginx:alpine
COPY --from=0 /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
