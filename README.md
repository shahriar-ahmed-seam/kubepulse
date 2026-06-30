<div align="center">

<img src="frontend/public/favicon.svg" width="76" alt="KubePulse logo" />

# KubePulse

### Real-Time Kubernetes Observability & Chaos Engineering — in a cinematic console

See your cluster **breathe**. Break it **on purpose**. Watch it **heal**.

[![Live Demo](https://img.shields.io/badge/Live_Demo-kubepulse.vercel.app-22d3ee?style=for-the-badge&logo=vercel&logoColor=white)](https://kubepulse.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-818cf8?style=for-the-badge)](LICENSE)
![React](https://img.shields.io/badge/React_18-0a0e1a?style=for-the-badge&logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-0a0e1a?style=for-the-badge&logo=fastapi)
![Kubernetes](https://img.shields.io/badge/Kubernetes-0a0e1a?style=for-the-badge&logo=kubernetes)

<a href="https://kubepulse.vercel.app">
<img src="docs/hero.jpg" width="100%" alt="KubePulse hero — cinematic Kubernetes console" />
</a>

</div>

---

## ✨ Overview

**KubePulse** is a production-grade DevOps console that makes Kubernetes resilience *visible*. It streams every pod in real time, lets you inject controlled failure with a click, and narrates the control plane reconciling back to a healthy state — all wrapped in a fast, cinematic, glassmorphic interface.

It ships in two modes from a single codebase:

- **🌐 Standalone demo mode** — a complete in-browser cluster simulator with self-healing, live metrics and AI analysis. Zero backend, zero infrastructure. This is what runs on the [live demo](https://kubepulse.vercel.app).
- **🔌 Live mode** — point it at the included FastAPI backend to observe and control a **real** Kubernetes cluster via the official Python client, with optional Gemini-powered log analysis.

> The exact same UI runs against both — because everything flows through one data contract.

---

## 📸 Screenshots

<div align="center">

**Cluster Control Room — live pods, metrics, chaos & event stream**

<img src="docs/dashboard.png" width="100%" alt="KubePulse live console" />

**Platform features**

<img src="docs/features.png" width="100%" alt="KubePulse features" />

</div>

---

## 🎬 The "money shot"

1. Open the **Cluster Control Room**.
2. Hit **Inject Chaos → kill an entire service**.
3. Watch pods turn violet (terminating), the health gauge dip, and the event stream light up.
4. Seconds later, the scheduler recreates pods, badges them **NEW**, and the gauge climbs back to 100%.

Resilience you can *watch*. Perfect for demos, interviews, talks and README GIFs.

---

## 🚀 Features

| | Feature | What it does |
|---|---|---|
| 👁️ | **Real-Time Observability** | Every pod across every namespace with status, restarts, readiness and rolling CPU sparklines. |
| 💥 | **Chaos Engineering** | Terminate a single pod or an entire service; watch Kubernetes reconcile desired state. |
| 🧠 | **AI Incident Analysis** | Reads pod logs, scores health 0–100, classifies severity and recommends the next action. |
| 📊 | **Cluster Health Score** | A single honest number from readiness ratios and restart penalties, on an animated gauge. |
| 🪄 | **Event Timeline** | A live, narrated activity feed of scheduling, failure, chaos and self-healing. |
| 🔎 | **Search & Filter** | Instant filtering by name, image, node, status and namespace. |
| 🔔 | **Toast notifications** | Non-blocking, animated feedback for every action. |
| 🎛️ | **Runs anywhere** | Standalone on Vercel, or wired to live Kubernetes + FastAPI. |

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────┐
│  CONSOLE — React 18 + Vite + Tailwind + Framer Motion          │
│  Cinematic SPA · glassmorphism · polling data layer            │
└───────────────┬───────────────────────────┬───────────────────┘
                │ live mode                  │ demo mode (default)
                ▼                            ▼
┌───────────────────────────┐   ┌────────────────────────────────┐
│  API — FastAPI (Python)   │   │  In-browser Cluster Simulator  │
│  /status /chaos /analyze  │   │  reconciliation + metrics +    │
└───────┬───────────┬───────┘   │  local AI analyzer             │
        │           │           └────────────────────────────────┘
        ▼           ▼
┌───────────────┐ ┌──────────────────┐
│  Kubernetes   │ │  Gemini AI        │
│  (kind/EKS…)  │ │  log analysis     │
└───────────────┘ └──────────────────┘
```

A single `clusterService` abstracts the data source, so the UI never knows (or cares) whether it's talking to a simulator or a real control plane.

### Tech stack

| Layer | Technology |
|------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, Lucide |
| Backend | FastAPI, Uvicorn, Pydantic |
| Cluster | Kubernetes Python client, kind |
| AI | Google Gemini (live) · built-in analyzer (demo) |
| Hosting | Vercel (frontend) · Docker (backend) |

---

## 🧑‍💻 Getting started

### Run the console (standalone — no backend needed)

```bash
cd frontend
npm install
npm run dev        # → http://localhost:3000
```

That's it. The in-browser simulator gives you a full, interactive cluster.

### Connect to a real Kubernetes cluster

```bash
# 1. Spin up a demo cluster + workloads
kind create cluster --name kubepulse
kubectl apply -f k8s/deployments.yaml

# 2. Start the backend
cd backend
python -m venv venv && . venv/Scripts/activate   # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env                              # add GEMINI_API_KEY (optional)
python main.py                                    # → http://localhost:8000

# 3. Point the frontend at it
cd ../frontend
# in .env:
#   VITE_USE_MOCKS=false
#   VITE_API_URL=http://localhost:8000
npm run dev
```

### Docker Compose

```bash
docker-compose up --build
```

---

## ⚙️ Configuration

Frontend (`frontend/.env`):

| Variable | Default | Description |
|---------|---------|-------------|
| `VITE_USE_MOCKS` | `true` | `true` = in-browser simulator; `false` = live backend. |
| `VITE_API_URL` | `http://localhost:8000` | FastAPI base URL (live mode). |
| `VITE_POLL_INTERVAL` | `2000` | Polling cadence in ms. |
| `UNSPLASH_ACCESS_KEY` | — | **Build-time only.** Used by `npm run fetch:images`; never shipped to the browser. |

Backend (`backend/.env`): `GEMINI_API_KEY` — optional; analysis gracefully degrades without it.

---

## ☁️ Deploy your own

The frontend deploys to Vercel as a static Vite build:

```bash
cd frontend
vercel --prod
```

Or connect the repo in the Vercel dashboard with **Root Directory = `frontend`**. No environment variables are required for demo mode.

---

## 📡 API reference (live mode)

| Method | Endpoint | Description |
|-------|----------|-------------|
| `GET` | `/status` | All pods with status, readiness, restarts, age, node, IP. |
| `POST` | `/chaos/{pod}?namespace=` | Force-deletes a pod (grace period 0). |
| `GET` | `/analyze/{pod}?namespace=` | Pod logs + AI health analysis. |
| `GET` | `/deployments` | All deployments with desired/ready replica counts. |

---

## 🗺️ Roadmap

- [ ] WebSocket streaming (replace polling)
- [ ] Prometheus / metrics-server integration for real CPU & memory
- [ ] Multi-cluster switching
- [ ] Custom chaos scenarios (CPU spike, network latency, partition)
- [ ] Auth + RBAC for live mode
- [ ] Historical incident replay

---

## 🙏 Credits

Cinematic imagery courtesy of [Unsplash](https://unsplash.com). Built with React, FastAPI, Kubernetes and a lot of care for the DevOps community.

## 📝 License

[MIT](LICENSE) — free for learning, portfolios and production.

<div align="center">

**[▶ Launch the live demo](https://kubepulse.vercel.app)** · ⭐ Star the repo if it helped you

</div>
