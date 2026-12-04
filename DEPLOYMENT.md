# CareBubbles — Deployment Guide

This guide covers the recommended deployment options for the full stack (React frontend + Express backend + MySQL database).

---

## Option A — Render (Recommended, easiest)

Render can host both the web service (backend) and static site (frontend), plus a managed MySQL database.

### 1. Create the MySQL database
- In Render, create a **MySQL** instance (or use a free-tier provider like Aiven/TiDB/PlanetScale).
- Note the connection details: host, port, user, password, database name.

### 2. Load the schema
```bash
mysql -h <host> -P <port> -u <user> -p < <database/schema.sql>
mysql -h <host> -P <port> -u <user> -p <database> < database/seed.sql
mysql -h <host> -P <port> -u <user> -p <database> < database/auth_migration.sql
```
(Many managed DBs give you a web SQL console — you can paste the SQL files there too.)

### 3. Deploy the backend (Render Web Service)
- New Web Service → connect your GitHub repo
- **Root directory:** `backend`
- **Build command:** `npm install`
- **Start command:** `npm start`
- **Environment variables:**
  ```
  DB_HOST=<your db host>
  DB_PORT=3306
  DB_USER=<db user>
  DB_PASSWORD=<db password>
  DB_NAME=<db name>
  JWT_SECRET=<long random string>
  NODE_ENV=production
  COOKIE_SECURE=true
  CORS_ORIGIN=https://<your-frontend-domain>
  ```
- Note the backend URL, e.g. `https://carebubbles-api.onrender.com`

### 4. Deploy the frontend (Render Static Site)
- New Static Site → same repo
- **Root directory:** `frontend`
- **Build command:** `npm install && npm run build`
- **Publish directory:** `dist`
- **Environment variable:** `VITE_API_URL=https://carebubbles-api.onrender.com/api` (if you switch the frontend to absolute URLs — see "Connecting frontend to backend" below)

### 5. Connect them
Two approaches:

**Approach 1 (recommended): rewrite instead of proxy.**
Add this rewrite rule in `frontend/vite.config.js` preview/static config, or a `vercel.json`/`_redirects` if on other hosts:

```js
// in vite.config.js build — for Render static, add a rewrite via
// public/_redirects file:  /*  /index.html  200   (SPA fallback)
// and set the axios baseURL to the deployed API:
```

In `frontend/src/services/api.js` change:
```js
const baseURL = import.meta.env.VITE_API_URL || '/api';
```
(then rebuild with `VITE_API_URL` set)

**Approach 2 (dev-style): run a combined server.**
Build the frontend (`npm run build`), serve `dist/` from Express, and deploy only one service.

Add to `backend/src/app.js` (before notFound):
```js
const path = require('path');
app.use(express.static(path.join(__dirname, '../../frontend/dist')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../../frontend/dist/index.html')));
```

---

## Option B — Railway (single platform, very simple)

1. Create a project on Railway → **Provision MySQL** (Railway provides the connection string).
2. Add a **GitHub repo** service → set root `backend`, start `npm start`.
3. Add another service (or a static deploy) for `frontend` with build `npm install && npm run build` and `dist`.
4. In the backend, Railway auto-injects `MYSQLHOST`, `MYSQLUSER` etc. — map them to `DB_HOST`, `DB_PASSWORD`, etc. in the service variables.
5. Load `schema.sql`, `seed.sql`, `auth_migration.sql` via the Railway MySQL plugin query window.

---

## Option C — Vercel (frontend) + Render/Railway (backend + DB)

1. **Backend:** Render or Railway as above.
2. **Frontend:** import repo into Vercel, root `frontend`, framework Vite (auto-detected). Add env `VITE_API_URL`.
3. Add `frontend/vercel.json` for SPA routing:
   ```json
   { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
   ```

---

## Option D — Docker (full control / VPS)

`docker-compose.yml` at project root:

```yaml
version: '3.8'
services:
  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}
      MYSQL_DATABASE: hospital_db
    volumes:
      - ./database/schema.sql:/docker-entrypoint-initdb.d/01-schema.sql
      - ./database/seed.sql:/docker-entrypoint-initdb.d/02-seed.sql
      - ./database/auth_migration.sql:/docker-entrypoint-initdb.d/03-auth.sql
      - db_data:/var/lib/mysql
    ports: ["3307:3306"]

  api:
    build: ./backend
    environment:
      DB_HOST: db
      DB_PORT: 3306
      DB_USER: root
      DB_PASSWORD: ${DB_PASSWORD}
      DB_NAME: hospital_db
      JWT_SECRET: ${JWT_SECRET}
      NODE_ENV: production
      COOKIE_SECURE: "false"
      CORS_ORIGIN: http://localhost:8080
    depends_on: [db]
    ports: ["5000:5000"]

  web:
    build: ./frontend
    ports: ["8080:80"]

volumes:
  db_data:
```

A simple `backend/Dockerfile`:
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev || npm install --omit=dev
COPY src ./src
CMD ["node", "src/server.js"]
```

A `frontend/Dockerfile` (nginx serving the build, proxying /api):
```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY . .
RUN npm install && npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
```

`frontend/nginx.conf`:
```nginx
server {
  listen 80;
  root /usr/share/nginx/html;
  location /api/ {
    proxy_pass http://api:5000;
    proxy_set_header Host $host;
  }
  location / { try_files $uri /index.html; }
}
```

Then: `docker compose up --build` → http://localhost:8080

---

## Production Checklist

- [ ] Change the **admin password** (`Admin@12345` is a demo credential in this repo)
- [ ] Generate a strong `JWT_SECRET` (`openssl rand -hex 32`)
- [ ] Set `COOKIE_SECURE=true` (HTTPS only)
- [ ] Set `NODE_ENV=production` (disables the dev-only reset-token display in forgot-password)
- [ ] Set `CORS_ORIGIN` to the exact frontend URL
- [ ] Use HTTPS (Render/Vercel/Railway provide it automatically)
- [ ] Database backups enabled (managed providers include them)
- [ ] Never commit `.env` (already in `.gitignore`)

---

## Cost Summary (student-friendly)

| Platform | Free tier fits? |
|---|---|
| Render | Yes — free web service (sleeps after idle) + free MySQL trial |
| Railway | Trial credit; small hobby plan ~$5/mo |
| Vercel (frontend) + Render (api/db) | Yes, free |
| Docker on VPS | Needs a ~$5/mo server (Oracle Cloud has a free tier) |
