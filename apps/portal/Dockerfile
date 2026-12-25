FROM node:22-alpine AS build
WORKDIR /repo/apps/portal
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# VITE_ values are written into the files the browser downloads: never put a secret here.
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/portal/dist /usr/share/nginx/html
