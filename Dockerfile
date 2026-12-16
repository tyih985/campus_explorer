# Backend image. Build targets:
#   dev   ts-node server, used by compose.yaml
#   test  type-check + mocha suite, used by CI: docker build --target test .
#   prod  compiled JS on a slim runtime (the default target)

FROM node:24-slim AS base
# Node running as PID 1 ignores SIGTERM, so `docker stop` and pod shutdowns would wait until the process is killed.
# tini runs as PID 1 instead and forwards signals to node.
RUN apt-get update && apt-get install -y --no-install-recommends tini && rm -rf /var/lib/apt/lists/*
ENTRYPOINT ["/usr/bin/tini", "--"]
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS dev
COPY . .
# The backend persists each dataset as data/<base64url(id)>.json; "cm9vbXM" is base64url("rooms"),
# the dataset id the frontend queries. Seeding it means the app works without a PUT /dataset first.
COPY datasets/rooms.json data/cm9vbXM.json
EXPOSE 4321
# Same as `npm run start`, minus the npm wrapper (which logs an error every time compose watch restarts it).
CMD ["node_modules/.bin/ts-node", "src/App.ts"]

FROM deps AS test
COPY . .
RUN npx tsc --noEmit && npm test

FROM deps AS build
COPY tsconfig.json ./
COPY src ./src
# --rootDir keeps the entry point at dist/App.js and data/ at dist/../data, where DatasetProcessor expects it.
RUN npx tsc --rootDir src --outDir dist

# Runtime dependencies only (~20 MB instead of ~210 MB). The course's @ubccpsc310/project-support package
# require()s chai as soon as it loads, but package.json lists chai as a devDependency, so promote it here.
FROM base AS prod-deps
COPY package.json package-lock.json ./
RUN npm pkg set "dependencies.chai=$(node -p "require('./package-lock.json').packages['node_modules/chai'].version")" \
	&& npm pkg delete devDependencies.chai \
	&& npm install --omit=dev --no-audit --no-fund

FROM base AS prod
ENV NODE_ENV=production
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
RUN mkdir data && chown node:node data
COPY --chown=node:node datasets/rooms.json data/cm9vbXM.json
USER node
EXPOSE 4321
CMD ["node", "dist/App.js"]
