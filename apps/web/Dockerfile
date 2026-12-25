FROM node:22-alpine AS build
WORKDIR /repo/apps/web
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_PORTAL_URL
ARG VITE_PUBLIC_URL
ENV VITE_PORTAL_URL=$VITE_PORTAL_URL VITE_PUBLIC_URL=$VITE_PUBLIC_URL
RUN npm run build

FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/web/dist/client /usr/share/nginx/html
