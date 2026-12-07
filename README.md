# TrekNepal: Trek Guide and Travel Blog

TrekNepal lists Nepal trekking routes, lets logged-in users rate them from 1 to 5 stars, and runs a travel blog with categories and approved comments. It is built with Django, Django REST Framework and a vanilla JavaScript frontend that calls the API with `fetch()`.

## Screenshots

| Home | Treks (filter applied) |
| --- | --- |
| ![Home](screenshots/home.png) | ![Treks](screenshots/treks-filter.png) |

| Trek detail | Blog list |
| --- | --- |
| ![Trek detail](screenshots/trek-detail.png) | ![Blog list](screenshots/blog-list.png) |

| Post detail | Login |
| --- | --- |
| ![Post detail](screenshots/post-detail.png) | ![Login](screenshots/login.png) |

| Django admin | Mobile view |
| --- | --- |
| ![Admin](screenshots/admin.png) | ![Mobile](screenshots/mobile.png) |

**Browsable API** at `/api/v1/treks/`:

![API](screenshots/api-treks.png)

## Features

- **Treks:** region, difficulty, days, max altitude, best season and cover photo, with search, filters, ordering and pagination
- **Reviews:** logged-in users give a trek 1 to 5 stars and a comment, one review per user per trek
- **Blog:** staff write posts with categories, tags, cover images and slugs; only published posts are public
- **Comments:** logged-in users comment on posts; comments appear after staff approve them in admin
- **Auth:** JWT login (no public sign-up; staff create accounts in admin)
- **Roles:** visitors read, logged-in users review and comment, staff manage content

## Tech stack

Python, Django 6, Django REST Framework, SimpleJWT, django-filter, django-cors-headers, Bootstrap 5, vanilla JavaScript, WhiteNoise, Gunicorn, dj-database-url, Cloudinary. SQLite locally, PostgreSQL in production.

## Local setup

```bash
git clone https://github.com/<your-username>/treknepal.git
cd treknepal
uv sync                      # or: pip install -r requirements.txt
cp .env.example .env         # on Windows: copy .env.example .env
```

Edit `.env` and set a real `SECRET_KEY`. Generate one with:

```bash
uv run python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Then:

```bash
uv run python manage.py migrate
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

Open http://127.0.0.1:8000/ for the site and http://127.0.0.1:8000/admin/ for admin. Add treks, categories and posts there.

Run the tests:

```bash
uv run python manage.py test
```

## Environment variables

| Variable | Purpose | Example |
| --- | --- | --- |
| `SECRET_KEY` | Django secret key (required) | `'long-random-string'` |
| `DEBUG` | `True` locally, `False` in production | `True` |
| `ALLOWED_HOSTS` | Comma-separated hosts | `localhost,127.0.0.1` |
| `DATABASE_URL` | PostgreSQL URL; empty means SQLite | `postgres://...` |
| `CLOUDINARY_URL` | Image storage; empty means local `media/` | `cloudinary://...` |
| `SECURE_SSL_REDIRECT` | Set to `False` to test `DEBUG=False` locally | `True` |

## API

All endpoints live under `/api/v1/`. Reading is public. Writing needs a JWT: `Authorization: Bearer <access token>`. Lists are paginated at 9 items per page.

| Method | URL | What it does | Who |
| --- | --- | --- | --- |
| POST | `/auth/token/` | Log in; returns access and refresh tokens | Anyone |
| POST | `/auth/token/refresh/` | Get a new access token | Anyone |
| GET | `/treks/` | List treks; `?region=`, `?difficulty=`, `?search=`, `?ordering=-average_rating` | Anyone |
| GET | `/treks/{slug}/` | Trek detail with average rating | Anyone |
| POST / PUT / DELETE | `/treks/`, `/treks/{slug}/` | Create, edit, delete a trek | Staff |
| GET | `/treks/{slug}/reviews/` | Reviews for a trek | Anyone |
| POST | `/treks/{slug}/reviews/` | Add my review (one per trek) | Logged in |
| GET | `/posts/` | Published posts; `?category=`, `?search=`, `?related_trek=` | Anyone |
| GET | `/posts/{slug}/` | Post detail | Anyone |
| POST / PUT / DELETE | `/posts/`, `/posts/{slug}/` | Create, edit, delete a post | Staff |
| GET | `/categories/` | All blog categories | Anyone |
| GET / POST | `/posts/{slug}/comments/` | Approved comments / add a comment | Anyone / Logged in |

## Production notes

- Secrets come from environment variables; no secrets are committed.
- WhiteNoise serves static files after `collectstatic`.
- Uploaded images go to Cloudinary when `CLOUDINARY_URL` is set.
- API throttling: 100 requests/hour for visitors, 1000/hour for users.
- `python manage.py check --deploy` reports no issues with `DEBUG=False`.
- Deploy on Render with build command `./build.sh` and start command `gunicorn config.wsgi:application`.