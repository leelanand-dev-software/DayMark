# Daymark

A single-user todo app built with Next.js, TypeScript, and SQLite. Tasks are stored on the server and remain available after restarting the app.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The SQLite database is created automatically at `data/todos.sqlite`.

## Features

- Create, edit, complete, and delete tasks
- Categories, priorities, and due dates
- Today, Upcoming, All tasks, and Completed views
- Search and daily progress summary
- SQLite-backed API routes at `/api/todos`

## Deployment

This starter has no sign-in and its API is accessible to anyone who can reach the app. Use it locally or behind trusted access controls; do not expose it publicly with private task data.

The SQLite database requires a persistent, writable filesystem. Many serverless deployments provide temporary storage, so use a persistent host or replace the local SQLite adapter with a hosted database before deploying there.

## Docker

Build and run locally with Docker Compose:

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000). Compose mounts a named volume at `/app/data`, so your SQLite database survives container recreation. Stop the app with `docker compose down`; the named volume is kept. To remove the database too, use `docker compose down --volumes`.

### Publish the image to Docker Hub

Docker Hub stores container images; it does not run the app. Create a Docker Hub repository (for example, `daymark`), then replace `YOUR_DOCKERHUB_USERNAME` with your Docker Hub username:

```bash
docker login
docker build -t YOUR_DOCKERHUB_USERNAME/daymark:1.0.0 .
docker push YOUR_DOCKERHUB_USERNAME/daymark:1.0.0
```

To run the published image on a machine with Docker, keep the database on a persistent host directory:

```bash
docker run -d --name daymark --restart unless-stopped -p 3000:3000 -v daymark-data:/app/data YOUR_DOCKERHUB_USERNAME/daymark:1.0.0
```

Use a persistent-volume container host or VPS for the database. This app currently has no authentication; add sign-in and access controls before exposing it publicly.
