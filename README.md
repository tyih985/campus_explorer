# UBC Campus Explorer

<img width="2542" height="1193" alt="Screenshot 2025-09-08 010043" src="https://github.com/user-attachments/assets/feab1a25-dea7-4dbb-bb5b-af1d2782564a" />

[Video Demo](https://www.youtube.com/watch?v=YIxMDEBNB6k)

UBC Campus Explorer shows walking routes and times between classrooms on campus. Pick 2–5 rooms, then click a pair in the Walking Distances table to draw the fastest route on the map.

- `frontend/` React + Vite + Tailwind app; the map and walking directions come from Mapbox.
- `src/` Express + TypeScript query server (originally the UBC CPSC 310 "InsightUBC" project). It stores datasets of course sections or campus rooms and answers JSON queries over them.

---

## Table of Contents
- [Prerequisites](#prerequisites)
- [Run with Docker Compose (recommended)](#run-with-docker-compose-recommended)
- [Run locally without Docker](#run-locally-without-docker)
- [Production-like stack](#production-like-stack)
- [Datasets](#datasets)
- [CI/CD (Jenkins + minikube)](#cicd-jenkins--minikube)

---

## Prerequisites
- Docker Desktop (or Docker Engine with Compose v2.22+)
- Node.js 24 (only needed to run without Docker; see `.nvmrc`)

## Run with Docker Compose (recommended)
```
docker compose up --build --watch
```
- Frontend: http://localhost:5173 (Vite, with hot reload)
- Backend: http://localhost:4321

`--watch` copies your edits into the running containers: frontend changes hot-reload, backend changes in `src/` restart the server, and `package.json` changes rebuild the image. The `rooms` dataset the app needs is preloaded. Stop with `Ctrl+C`, or `docker compose down`.

## Run locally without Docker
```
npm install
cd frontend && npm install
```
1. Seed the `rooms` dataset (once; see [Datasets](#datasets)):
   ```
   mkdir -p data && cp datasets/rooms.json data/cm9vbXM.json
   ```
2. Start the backend (repo root): `npm run start`
3. Start the frontend (`frontend/`): `npm run dev`, then open http://localhost:5173

The Vite dev server forwards `/api/*` to `http://localhost:4321` (Docker Compose points it at the `backend` container instead via `API_PROXY_TARGET`).

Backend checks: `npm test`, `npx tsc`, `npm run lint:check`, `npm run prettier:check`. Note that `npm test` wipes `data/`, so seed again afterwards.
Frontend checks: `npm run lint`, `npm run build`.

## Production-like stack
```
docker compose -f compose.prod.yaml up --build -d
```
Open http://localhost:8080. The frontend is a static build served by nginx, which proxies `/api/*` to the backend; the backend port is not published. Stop with `docker compose -f compose.prod.yaml down`.

## Datasets
The backend persists each dataset as `data/<base64url(id)>.json`. That directory is runtime state and is not committed. The frontend queries a rooms dataset with the id `rooms`.

- `datasets/rooms.json` is the parsed `rooms` dataset. Docker images copy it to `data/cm9vbXM.json` (`cm9vbXM` is base64url for `rooms`), so the app works immediately.
- `datasets/campus.zip` is the raw source data. To re-import it, use the API instead of seeding:
  ```
  curl -X PUT --data-binary @datasets/campus.zip http://localhost:4321/dataset/rooms/rooms
  ```
  Parsing looks up each building's coordinates on the CPSC 310 geolocation server (`cs310.students.cs.ubc.ca`), so this needs that server to be reachable. The PUT is rejected if a `rooms` dataset already exists; remove it first with `curl -X DELETE http://localhost:4321/dataset/rooms`.

## CI/CD (Jenkins + minikube)
The `Jenkinsfile` tests both apps, builds and pushes images to GHCR, and deploys them to a local minikube cluster with the manifests in `k8s/`. The Jenkins controller itself is defined in `ci/jenkins/`. See [docs/deployment.md](docs/deployment.md) for setup.
