# AI Jobz — Intelligent Hiring Platform

**Project page:** https://javidjs07.github.io/Ai-Job/

**Keywords:** applicant tracking system, resume screening, nlp, spacy, sentence transformers, fastapi, nextjs, postgresql, redis, docker


AI Jobz is a full-stack AI-powered resume screening and applicant tracking system (ATS). It uses NLP and machine learning to parse resumes, score candidates against job descriptions, and rank applicants automatically — built for modern, multi-user recruiting teams.

Developed by **Javid**.

## ✨ Features

- **AI Resume Parsing** — extracts skills, experience, education, certifications, and projects from PDF/DOCX resumes using spaCy NLP
- **ATS Scoring Engine** — TF-IDF and sentence-transformer embeddings calculate skill match, experience match, education match, and keyword match scores
- **Smart Job Matching** — AI analyzes job descriptions to auto-extract required/preferred skills
- **Candidate Ranking** — automatically ranks all applicants for a job by ATS fit score
- **Multi-Role Access** — Admin, Recruiter, and Applicant roles with distinct dashboards and permissions
- **Real-time Analytics** — hiring funnel, ATS score distribution, top skills, and pipeline radar charts
- **Premium UI** — glassmorphism design system with gradient accents, smooth animations, and a fully responsive layout
- **Production Monitoring** — Prometheus metrics + Grafana dashboards out of the box

## 🏗️ Architecture

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, Recharts |
| Backend | FastAPI, SQLAlchemy 2.0 (async), Alembic |
| Database | PostgreSQL 16 |
| Cache / Rate Limiting | Redis 7 |
| AI/NLP | spaCy, Sentence-Transformers, scikit-learn |
| Monitoring | Prometheus + Grafana |
| Auth | JWT (access + refresh tokens), bcrypt password hashing |

## 🚀 Getting Started

### Prerequisites
- Docker and Docker Compose installed

### Run with Docker Compose

```bash
docker compose up --build
```

This starts 6 services:

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000/api/v1/docs |
| PostgreSQL | localhost:5432 |
| Redis | localhost:6379 |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3001 |

### Default Login

```
Email: admin@aijobz.com
Password: Admin@123456
```

## 👥 Multi-User Access

AI Jobz is built to support concurrent multi-user access out of the box:

- **Stateless JWT auth** — any number of users can be logged in simultaneously across devices/browsers; tokens are verified per-request with no server-side session storage
- **Async database layer** — SQLAlchemy async engine + asyncpg connection pooling handles concurrent reads/writes safely
- **Redis-backed rate limiting** — per-user/per-IP request throttling prevents any single user from overwhelming the API
- **Role-based access control** — Admin, Recruiter, and Applicant roles enforce data isolation (e.g. applicants only see their own resumes/applications; recruiters see all candidates for jobs they manage)
- **Horizontal scalability** — the backend is stateless and can be scaled to multiple replicas behind a load balancer; Postgres and Redis are the only shared state

To expose AI Jobz to other users on your network or the internet:

1. Set `NEXT_PUBLIC_API_URL` in `docker-compose.yml` to your server's public IP or domain
2. Update `BACKEND_CORS_ORIGINS_STR` in `backend/.env` to include your public frontend URL
3. Change `SECRET_KEY` in `backend/.env` to a long random string for production
4. Put a reverse proxy (Nginx/Caddy) with HTTPS in front of both services
5. Consider managed Postgres/Redis for production durability

## 📁 Project Structure

```
ai-jobz/
├── backend/          FastAPI application
│   ├── app/
│   │   ├── api/      REST endpoints
│   │   ├── core/     config, security, dependencies
│   │   ├── models/   SQLAlchemy ORM models
│   │   ├── schemas/  Pydantic request/response schemas
│   │   ├── services/ business logic (parsing, scoring, matching)
│   │   └── db/       database session & init
│   ├── alembic/      database migrations
│   └── tests/        unit, API, and integration tests
├── frontend/         Next.js application
│   └── src/
│       ├── app/      pages (App Router)
│       ├── components/
│       ├── lib/       API client
│       └── store/     Zustand auth store
├── monitoring/       Prometheus & Grafana config
├── docs/             architecture, deployment, developer guides
└── docker-compose.yml
```

## 🔧 Troubleshooting

### Fresh start (wipe database volumes)
If you hit database errors on restart (enum conflicts, migration issues), wipe volumes and rebuild:
```bash
docker compose down -v
docker compose up --build
```

### Backend won't start
Check logs: `docker compose logs backend`

### Port conflicts
If ports 3000/8000 are in use, edit `docker-compose.yml` and change the host ports.

---

**Developed by Javid**
