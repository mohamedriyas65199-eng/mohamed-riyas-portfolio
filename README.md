# Mohamed Riyas A — Portfolio

Full-stack portfolio web application built with **HTML, CSS, and vanilla JavaScript** on the frontend and **Django + Django REST Framework** on the backend.

## Project Structure

```text
.
├── backend/
│   ├── config/                  # Django project settings, URLs, WSGI/ASGI
│   ├── contact/                 # Contact Message model, serializer, API view
│   ├── portfolio/               # Project & Skill models, serializers, API views, seed command
│   ├── build.sh                 # Render build script
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── css/
│   │   └── styles.css           # Editorial design system (Fraunces + Inter)
│   ├── js/
│   │   ├── main.js              # Mobile nav, projects/skills loaders, contact form, scroll reveal
│   │   └── project.js           # Project detail page loader (?slug=...)
│   ├── favicon.svg
│   ├── index.html
│   └── project.html
├── .env.example
├── .gitignore
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health/` | Health check (`{"status": "ok"}`) |
| `GET` | `/api/projects/` | List projects ordered by `order`, `-year`, `title` |
| `GET` | `/api/projects/<slug>/` | Retrieve a single project by slug |
| `GET` | `/api/skills/` | List skills ordered by `category`, `order`, `name` |
| `POST` | `/api/contact/` | Validate and save a contact message to the database |

---

## Local Development

### 1. Environment Variables

Copy the example file to `.env` in the project root:

```bash
cp .env.example .env
```

Environment variables used by Django (`backend/config/settings.py`):

| Variable | Required | Default / Local Value | Purpose |
| --- | --- | --- | --- |
| `SECRET_KEY` | Yes (prod) | Auto-generated ephemeral key when `DEBUG=True` | Django cryptographic signing key (required when `DEBUG=False`) |
| `DEBUG` | No | `False` (set `DEBUG=True` in `.env` for local dev) | Enable debug mode locally only |
| `ALLOWED_HOSTS` | Yes (prod) | `localhost,127.0.0.1` | Comma-separated hostnames |
| `DATABASE_URL` | No (local) | Empty (uses SQLite `backend/db.sqlite3`) | PostgreSQL connection URL |
| `CORS_ALLOWED_ORIGINS` | Yes (prod) | `http://localhost:3000,http://127.0.0.1:3000,http://localhost:5500,http://127.0.0.1:5500,http://localhost:8080,http://127.0.0.1:8080` | Comma-separated allowed frontend origins |

### 2. Backend Setup (Django + DRF)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_portfolio
python manage.py runserver 127.0.0.1:8000
```

- API base URL: `http://127.0.0.1:8000/api/`
- Django admin: `http://127.0.0.1:8000/admin/` (create an admin user with `python manage.py createsuperuser`)
- When `DATABASE_URL` is unset or empty, Django uses `backend/db.sqlite3` automatically. To use PostgreSQL locally, set `DATABASE_URL` in `.env` (for example `postgresql://postgres:postgres@localhost:5432/portfolio_db`) and re-run `migrate` and `seed_portfolio`.

### 3. Frontend Setup

In a second terminal from the project root:

```bash
python3 -m http.server 5500 --bind 127.0.0.1 --directory frontend
```

Open `http://127.0.0.1:5500/` in your browser. The frontend automatically points to `http://127.0.0.1:8000/api` when served locally on another port.

---

## Production Deployment

### 1. Backend + PostgreSQL on Render

1. Push this repository to GitHub.
2. In the Render dashboard, click **New → PostgreSQL**:
   - Name: `portfolio-db`
   - Choose the region closest to you and create the database.
   - Copy the **Internal Database URL** (starts with `postgresql://`).
3. Click **New → Web Service** and connect the same GitHub repository:
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `chmod +x build.sh && ./build.sh`
   - **Start Command**: `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`
4. Add these **Environment Variables** in the Render Web Service settings:
   - `SECRET_KEY` — a long random string (generate with `python3 -c "import secrets; print(secrets.token_urlsafe(50))"`)
   - `DEBUG` — `False`
   - `ALLOWED_HOSTS` — your Render service hostname (e.g. `portfolio-api.onrender.com`)
   - `DATABASE_URL` — paste the **Internal Database URL** from step 2
   - `CORS_ALLOWED_ORIGINS` — your deployed frontend URL (e.g. `https://your-site.netlify.app` or `https://your-site.vercel.app`, comma-separated if using multiple)
5. Deploy. `build.sh` installs dependencies, collects static files for WhiteNoise, runs database migrations, and executes `seed_portfolio` idempotently.
6. Verify the live API at `https://portfolio-api.onrender.com/api/health/` and `https://portfolio-api.onrender.com/api/projects/`.

### 2. Frontend on Netlify

1. Point the frontend to your Render API URL by adding this script tag before `<script src="js/main.js"></script>` in `frontend/index.html` and before `<script src="js/project.js"></script>` in `frontend/project.html`:

```html
<script>window.API_BASE = "https://portfolio-api.onrender.com/api";</script>
```

   (Replace the domain with your actual Render Web Service URL.)
2. In Netlify, click **Add new site → Import an existing project** and select the GitHub repository:
   - **Base directory**: `frontend`
   - **Build command**: *(leave blank — static HTML/CSS/JS)*
   - **Publish directory**: `frontend` (or `.` when Netlify sets base directory to `frontend`)
3. Deploy and copy your Netlify URL (`https://your-site.netlify.app`).
4. Add that exact URL to `CORS_ALLOWED_ORIGINS` in your Render Web Service environment variables and redeploy/restart the Render service.

### 3. Frontend on Vercel

1. Ensure `window.API_BASE` is set to your Render API URL in `frontend/index.html` and `frontend/project.html` as shown above.
2. In Vercel, click **Add New → Project** and import the GitHub repository:
   - **Framework Preset**: `Other`
   - **Root Directory**: `frontend`
   - **Build Command**: *(leave blank)*
   - **Output Directory**: `.`
3. Deploy and copy your Vercel URL (`https://your-site.vercel.app`).
4. Add that exact URL to `CORS_ALLOWED_ORIGINS` in your Render Web Service environment variables so browser requests are permitted.
