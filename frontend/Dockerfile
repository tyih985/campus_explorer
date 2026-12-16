# Frontend image. Build targets:
#   dev   Vite dev server with HMR, used by compose.yaml
#   test  lint + type-check, used by CI: docker build --target test frontend
#   prod  static build served by nginx (the default target)

FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS dev
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev"]

FROM deps AS test
COPY . .
RUN npm run lint && npx tsc -b

FROM deps AS build
COPY . .
RUN npm run build

FROM nginx:stable-alpine AS prod
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
