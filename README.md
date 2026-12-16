# UBC Campus Explorer

A web app that shows walking routes and times between classrooms at UBC. It started as a UBC
CPSC 310 course project in 2025: the query server is the course's "InsightUBC" project, and the
map frontend is built on top of it.

<img alt="The UBC campus map with a pin on every building and the 19-minute walking route from Allard Hall to the Osborne Centre drawn in purple" src="docs/screenshots/route-alrd-osbo.png">

[Video demo](https://www.youtube.com/watch?v=YIxMDEBNB6k)

## Features

- **Walking times between rooms.** Pick 2 to 5 of the 364 classrooms, and the Walking Distances
  table lists the walking time between every pair, from Mapbox's walking directions.
- **Routes on the map.** Click a pair to draw its fastest walking route, and click it again to hide
  it. Two rooms in the same building count as a 2-minute walk.
- **Every building on the map.** There's a pin on each of the 44 buildings; click one to see its
  name.
- **Room details.** Selecting a room shows its building's full name, its address and how many seats
  it has.
- **Favourites.** Heart a room to keep it in the Favourites tab. Favourites last until you reload
  the page.

<img alt="A closer view of the campus map: the 11-minute walking route from Ponderosa Commons to the Woodward building" src="docs/screenshots/route-pcoh-wood.png">

## Getting started

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
docker compose up --build --watch
```

Open http://localhost:5173. The rooms dataset is preloaded, so the app works right away. `--watch`
copies your edits into the running containers: frontend changes hot-reload, and backend changes in
`src/` restart the server.

To run without Docker, you need [Node.js](https://nodejs.org) 24 (see `.nvmrc`):

```bash
npm install && (cd frontend && npm install)
mkdir -p data && cp datasets/rooms.json data/cm9vbXM.json
npm run start                  # backend on :4321
cd frontend && npm run dev     # frontend on :5173, in a second terminal
```

## Commands

| Command                                             | What it does                                                 |
| --------------------------------------------------- | ------------------------------------------------------------ |
| `docker compose up --build --watch`                 | Run the app in development (Vite on :5173, backend on :4321) |
| `docker compose -f compose.prod.yaml up --build -d` | Run the production build on :8080, served by nginx           |
| `docker build --target test .`                      | Backend checks: type-check and the mocha test suite          |
| `docker build --target test frontend`               | Frontend checks: ESLint and type-check                       |

## Deployment

The `Jenkinsfile` runs the backend and frontend checks, builds both images, pushes them to
GitHub's container registry, and deploys them to a local minikube cluster with the Kubernetes
manifests in `k8s/`. The Jenkins server itself runs in Docker, defined in `ci/jenkins/`. See
[docs/deployment.md](docs/deployment.md) for the full setup.

## Data

The backend saves each dataset as `data/<base64url(id)>.json`. `datasets/rooms.json` is the
parsed rooms dataset, which the Docker images copy in as `data/cm9vbXM.json` (base64url for
`rooms`). `datasets/campus.zip` is the raw source; to re-import it, delete the dataset and upload
the zip:

```bash
curl -X DELETE http://localhost:4321/dataset/rooms
curl -X PUT --data-binary @datasets/campus.zip http://localhost:4321/dataset/rooms/rooms
```

Parsing looks up each building's coordinates on the CPSC 310 geolocation server, so that server has
to be reachable.

## How it works

- The React frontend (`frontend/`) loads every room with one JSON query to the backend
  (`POST /api/query`), then asks the Mapbox Directions API for a walking route between each pair of
  selected rooms.
- The backend (`src/`) is an Express and TypeScript query server. It parses zipped datasets of
  course sections or campus rooms, saves them to disk, and answers JSON queries with filtering,
  grouping and sorting.
- `/api/*` reaches the backend through the Vite dev server in development and through nginx in
  production.

Built with React, TypeScript, Vite, Tailwind CSS, Mapbox GL JS, Express, Docker, Jenkins and
Kubernetes.
