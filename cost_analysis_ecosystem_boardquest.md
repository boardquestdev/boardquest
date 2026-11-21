# BoardQuest Complete Ecosystem Cost Analysis & Hosting Feasibility Report
## Detailed Cost Evaluation of Developer Tools & Hosting Platforms for Admin, Review Center, and BoardQuesters

> **Document Type:** Institutional Financial Blueprint, Technical TCO & Cloud Architecture Feasibility  
> **Target Ecosystem:**  
> 1. **Admin Management Portal (`apps/admin`)** — SuperAdmin, Dean, Team Lead, and Question Bank Studio  
> 2. **Review Center Institutional Portal (`apps/review-center`)** — Faculty, Mock Exam Scheduling, Cohort Diagnostic Analytics  
> 3. **BoardQuesters Gamified Examinee App (`apps/game` / `BoardQuesters`)** — Students/Reviewees, Gamified Quests, Timed Challenges, Live Mock Exams  
> 4. **Core Backend REST API & Queue Worker (`apps/api`)** — Express 5, Node.js 20+, Prisma ORM, Agenda.js Job Engine  
> **Base Currency:** Philippine Peso (PHP, ₱) | Reference Exchange Rate: 1 USD ≈ 58.00 PHP  
> **Date:** November 2026  

---

## Executive Summary & System Overview

The **BoardQuest** board examination preparation ecosystem is composed of three interconnected frontend applications and a shared backend services engine:

```mermaid
flowchart TD
    subgraph FrontendClients ["Client Applications Layer"]
        Admin["Admin Portal (apps/admin)<br/>React 19 + Vite 8 + ReUI<br/>Audience: Deans, Admins, Subject Leads"]
        RC["Review Center Portal (apps/review-center)<br/>React 19 + Vite 8 + Base UI<br/>Audience: Review Directors, Faculty"]
        BQ["BoardQuesters Client (apps/game)<br/>React 19 + Vite 8 + Gamified Study<br/>Audience: Students, Reviewees, Examinees"]
    end

    subgraph EdgeCDN ["Edge & Security Network"]
        CF["Cloudflare Global Edge / CDN<br/>SSL, DDoS Shield, Asset Caching"]
    end

    subgraph ComputeBackend ["Application & Compute Layer"]
        API["Core REST API (apps/api)<br/>Express 5 + TypeScript + Prisma"]
        AgendaWorker["Agenda.js Background Worker<br/>Cron Jobs, Quota Resets, Scheduled Exams"]
    end

    subgraph DataPersistence ["Database & Storage Infrastructure"]
        Mongo[("MongoDB 7.0<br/>Primary Document Store")]
        RedisCache[("Redis Cache<br/>Rate Limiting & Exam Session State")]
        ObjectStore[("Supabase / Cloudflare R2 / S3<br/>Clinical Images, Diagrams, Excel Files")]
    end

    subgraph ManagedSaaS ["Managed External SaaS Tools"]
        Resend["Resend API<br/>Transactional Emails & Score Dispatch"]
        Pusher["Pusher Channels / Soketi<br/>Live Exam Broadcasts & Leaderboards"]
        Gemini["Google Gemini AI & n8n<br/>Question Generation & Explanation Pipelines"]
    end

    FrontendClients -->|HTTPS / WSS| CF
    CF --> Admin
    CF --> RC
    CF --> BQ
    CF --> API
    API --> AgendaWorker
    API --> Mongo
    API --> RedisCache
    API --> ObjectStore
    API --> Resend
    API --> Pusher
    API --> Gemini
```

### Workload & Resource Distribution Across the Three Apps

Understanding how resource load splits between the three client applications is vital for cost forecasting:

| Application | Primary User Persona | Concurrency Profile | Database & Traffic Impact | Share of Cloud Cost |
| :--- | :--- | :--- | :--- | :---: |
| **BoardQuesters (`apps/game`)** | Medical Technology students, reviewees, board examinees | **High & Spiky:** Synchronized mock board exams (300–1,000+ simultaneous students submitting questions every few seconds) | 70% of DB reads/writes, 85% of WebSocket/real-time events, 75% of CDN bandwidth | **~65% – 70%** |
| **Review Center (`apps/review-center`)** | Review center directors, branch managers, instructors | **Moderate:** Roster management, student score export, live proctor monitoring during exam windows | 20% of DB reads (heavy analytics aggregation pipelines), 10% of WebSocket events | **~18% – 22%** |
| **Admin Portal (`apps/admin`)** | System SuperAdmins, Deans, Subject Authors | **Low to Moderate:** Question authoring, Bloom's Taxonomy curation, user role assignment, audit logs | 10% of DB queries (curation, batch Excel import), 5% of API traffic | **~10% – 13%** |

---

## 1. Deep Dive: Managed Developer Tools & SaaS Services

This section evaluates the specific cloud tools integrated into the BoardQuest codebase, detailing their pricing tiers, resource limits, operational roles, and cost-effective alternatives.

### 1.1 Resend (Transactional Email Service)

In BoardQuest, email delivery is handled by Resend (`resend: ^6.24.0` in `apps/api/package.json`).

* **Operational Roles:**
  * Student email confirmation and account activation
  * Faculty, Dean, and Review Center coordinator credential delivery
  * Password reset tokens via secure cryptographic links
  * Automated diagnostic scorecards and mock exam performance summaries
  * Critical system audit alerts to SuperAdmins
* **Pricing & Tier Breakdown:**

| Resend Tier | Monthly Cost (USD) | Monthly Cost (PHP) | Monthly Email Volume | Rate Limit | Key Features | Recommended For |
| :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| **Free Tier** | $0 / mo | **₱0 / mo** | 3,000 emails/mo | 100 emails/day | 1 verified custom domain, webhooks, 3-day log retention | Capstone testing, pilot demo (<50 students) |
| **Pro Tier** | $20 / mo | **₱1,160 / mo** | 50,000 emails/mo | Unlimited / No daily cap | Dedicated IP add-on available, DKIM/SPF, 30-day logs, multi-domain | Production review center (300–1,000 reviewees) |
| **Scale Tier** | $50 / mo | **₱2,900 / mo** | 100,000 emails/mo | High-throughput burst | Priority deliverability, enterprise SLA | Multi-campus institutional scale |

* **Email Volume Modeling:**
  * A cohort of 500 reviewees across a 5-month review season:
    * 500 welcome/onboarding emails + 250 password/security requests = 750 emails
    * 6 mock board exams with automated diagnostic summary emails sent to 500 reviewees = 3,000 emails
    * Weekly streak reminders or study notices (optional) = 2,000 emails/month
    * Total estimated monthly volume: **~3,500 – 6,000 emails/month**.
  * *Verdict:* The **Resend Pro Tier ($20 / ₱1,160/mo)** provides ample headroom (50k limit) and removes the 100 emails/day barrier that would break mock exam score dispatches.
* **Cost-Saving Alternative (AWS SES):**
  * AWS Simple Email Service (SES) charges **$0.10 per 1,000 emails** (~₱5.80 per 1k emails).
  * 6,000 emails would cost only **$0.60/month (₱35/mo)**.
  * *Trade-off:* Resend has superior developer ergonomics, modern React Email templates, and zero DNS warm-up latency. SES requires sandbox egress approval and manual deliverability tuning.

---

### 1.2 MongoDB 7.0 (Primary Database Engine)

The backend uses MongoDB with Prisma ORM (`@prisma/client: ^6.19.3` and `mongodb: ^7.2.0`). Because BoardQuest stores complex relational documents (questions with multiple distractor options, Bloom's cognitive taxonomy tags, student mock test attempts, item diagnostic statistics, and Agenda job states), database selection directly dictates system stability.

#### Deployment Options Comparison:

| Dimension | MongoDB Atlas M0 (Free) | MongoDB Atlas Shared (Flex / M2 / M5) | MongoDB Atlas Dedicated (M10) | Self-Hosted MongoDB 7.0 on Cloud VPS |
| :--- | :--- | :--- | :--- | :--- |
| **Monthly Cost** | **$0 (₱0 / mo)** | **$9 – $25 / mo (₱522 – ₱1,450 / mo)** | **$57 – $65 / mo (₱3,306 – ₱3,770 / mo)** | **$6 – $18 / mo (₱348 – ₱1,044 / mo)** |
| **Storage Capacity** | 512 MB shared | 2 GB – 5 GB shared | 10 GB – 128 GB dedicated SSD | 50 GB – 160 GB NVMe SSD (VPS disk) |
| **RAM & Compute** | Shared vCPU, dynamic RAM throttling | Shared burstable | 2 GB dedicated RAM, 1 vCPU burstable | 2 GB – 4 GB RAM dedicated to VPS |
| **Max Concurrent Connections** | 500 connections | 500 – 1,500 connections | 1,500 dedicated connections | Uncapped (configured via `mongod.conf`) |
| **High Availability & Replica Set** | Shared single cluster | Shared replica set | 3-node replica set (Primary + 2 Secondaries) | Single instance (Replica set requires 3 VPS nodes) |
| **Automated Backups** | None (Manual `mongodump` only) | Daily basic snapshot | Point-In-Time Recovery (PITR) & continuous snapshots | Automated cron script to Cloudflare R2 / S3 |
| **Performance Under 500-User Exam Burst** | **High risk of timeout / throttling** | Moderate (may experience query queuing) | **Smooth & reliable sub-15ms latency** | **High performance (local socket / NVMe)** |
| **Recommended Use Case** | Capstone defense & prototype testing | Small trial pilot (100 students) | **Production institutional review center** | **High-efficiency, cost-conscious startup/pilot** |

> [!IMPORTANT]
> **Why MongoDB Atlas M10 is Recommended for Production:**  
> During synchronized mock board exams, 300 to 500 students in the BoardQuesters app will submit answers simultaneously. MongoDB Atlas M0's 512 MB memory threshold and shared CPU will result in connection drops and failed question saves. The M10 dedicated cluster provides a guaranteed 3-node replica set with zero-downtime failover and automated point-in-time recovery.

---

### 1.3 Redis Cache & Distributed Rate Limiter

In BoardQuest, Redis (`ioredis: ^6.0.0` and `rate-limit-redis: ^6.0.1`) protects the Express 5 API from denial-of-service attempts and caches high-frequency read data (question definitions and active exam metadata).

| Provider | Plan | Monthly Cost (USD) | Monthly Cost (PHP) | Storage & Bandwidth | Best Suited For |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **Upstash Redis** | Serverless Free | $0 / mo | **₱0 / mo** | 10,000 commands/day, 256MB storage | Dev, staging, capstone defense |
| **Upstash Redis** | Serverless PayG | ~$2 – $5 / mo | **₱116 – ₱290 / mo** | $0.20 per 100k commands, auto-scale | Production baseline (500 reviewees) |
| **Redis Cloud** | Fixed 250MB | $5 / mo | **₱290 / mo** | 250MB RAM, 99.9% SLA | Consistent managed Redis instance |
| **Self-Hosted Docker** | Collocated on VPS | $0 extra | **₱0 / mo** | Uses ~40MB of host VPS RAM | All-in-one VPS deployment |

---

### 1.4 Pusher Channels vs. Self-Hosted Soketi (Real-Time Engine)

The backend integrates Pusher (`pusher: ^5.3.4`) to broadcast real-time events:
* Real-time proctor monitoring: Teachers see which examinees have started, paused, or submitted exams.
* Live leaderboard: Instant rank recalculations in BoardQuesters when students score bonus points.
* Real-time notifications: Instant in-app alerts when a new mock exam is published.

| Dimension | Pusher Sandbox (Free) | Pusher Startup Plan | Pusher Pro Plan | Self-Hosted Soketi (Docker) |
| :--- | :---: | :---: | :---: | :---: |
| **Monthly Cost** | **$0 (₱0 / mo)** | **$49 / mo (₱2,842 / mo)** | **$99 / mo (₱5,742 / mo)** | **$0 – $10 / mo (₱0 – ₱580 / mo)** |
| **Peak Concurrent Connections** | 100 concurrent | 500 concurrent | 2,000 concurrent | 5,000+ concurrent |
| **Daily Message Limit** | 200,000 msgs/day | 1,000,000 msgs/day | 4,000,000 msgs/day | Unlimited (bounded by VPS bandwidth) |
| **Setup & Maintenance** | Zero setup (Cloud API) | Zero setup | Zero setup | Requires Docker container + SSL proxy |
| **Verdict** | Good for demo; fails if >100 students online | Standard for 1 review center | Multi-center scale | **Massive cost-saver (100% Pusher protocol compatible)** |

> [!TIP]
> **Soketi Architecture Optimization:**  
> Soketi is a drop-in, open-source replacement for Pusher written in C++/Node.js. Because BoardQuest's frontend and backend already use standard Pusher SDK keys, swapping Pusher for Soketi requires only pointing `wsHost` to your domain. This immediately eliminates **₱2,842 to ₱5,742/month** in proprietary SaaS fees.

---

### 1.5 Cloud Media & Asset Storage (Supabase / Cloudflare R2 / AWS S3)

Used for clinical diagrams, microscopy photos, hematology blood smear slides, user avatars, and bulk question Excel spreadsheets (`.xlsx`).

| Storage Provider | Tier | Monthly Cost (USD) | Monthly Cost (PHP) | Included Storage | Egress Bandwidth Pricing | Best Suited For |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **Supabase Storage** | Free Tier | $0 / mo | **₱0 / mo** | 1 GB storage | 2 GB / month free | Prototype / Capstone |
| **Supabase Storage** | Pro Tier | $25 / mo | **₱1,450 / mo** | 100 GB storage | 250 GB / month included | Turnkey managed file storage |
| **Cloudflare R2** | Pay-as-you-go | **$0 – $3 / mo** | **₱0 – ₱174 / mo** | 10 GB free, then $0.015/GB | **$0.00 / GB (ZERO egress fees)** | **Optimal price-to-performance choice** |
| **AWS S3 + CloudFront** | Standard PayG | ~$3 – $8 / mo | **₱174 – ₱464 / mo** | Pay for exact GB used | $0.085/GB egress (free within 1TB CloudFront) | Enterprise AWS ecosystems |

---

### 1.6 AI Question Synthesis & n8n Workflows (Google Gemini API)

The Question Bank Studio in `apps/admin` integrates Google Gemini to generate clinical rationales, map items to Bloom's cognitive levels, and draft distractor alternatives.

| AI Model & Provider | Pricing Structure | Monthly Usage Estimation (500 Questions/mo) | Estimated Monthly Cost |
| :--- | :--- | :--- | :---: |
| **Google AI Studio (Gemini 1.5/2.0 Flash) Free** | 15 RPM / 1,500 RPD free tier | Initial authoring and testing batches | **₱0 / mo** |
| **Google Gemini 1.5 Flash (Paid Tier)** | $0.075 / 1M input tokens<br>$0.300 / 1M output tokens | ~2M input tokens + 1M output tokens | **~$0.45 / mo (₱26 / mo)** |
| **Google Gemini 1.5 Pro (Paid Tier)** | $1.250 / 1M input tokens<br>$5.000 / 1M output tokens | Complex psychometric test item validation | **~$5 – $15 / mo (₱290 – ₱870 / mo)** |
| **n8n Automation Engine** | Self-Hosted Community (Docker) | Runs alongside API on VPS | **₱0 / mo** |

---

## 2. Deep Dive: Hosting Platforms for the Three Frontends

All three client applications (`apps/admin`, `apps/review-center`, and `apps/game`) are built with React 19 + Vite 8. They compile into static asset bundles (HTML, CSS, JS chunks) and run entirely inside the client's web browser.

### 2.1 Frontend Hosting Platforms Comparison Matrix

| Hosting Platform | Free Tier Feasibility | Paid Tier Cost (PHP/mo) | Bandwidth & Traffic Limits | Deployment Speed & Monorepo Support | Latency in the Philippines | Overall Evaluation |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **Cloudflare Pages** | **Full Production (Unlimited)** | **₱0 / mo** ($0) | **Unlimited bandwidth**, unlimited monthly requests | Built-in pnpm & Turborepo support; preview links per PR | **Ultra-Low (<15ms)** via Manila & Cebu Edge data centers | **#1 Recommended Choice** for all 3 frontends |
| **Vercel** | Hobby (Non-commercial only) | **₱1,160 / user / mo** ($20/seat) | 100 GB / month on Hobby; 1 TB on Pro | Native Next.js/Vite support; fast global builds | Fast (Singapore & Tokyo edge nodes) | Excellent developer experience, but per-seat pricing gets expensive |
| **Netlify** | Free (100GB/mo) | **₱1,102 / user / mo** ($19/seat) | 100 GB / month; 300 build minutes/mo | Excellent Git integration and branch deploys | Fast (Global CDN) | Good, but strict build minute limitations on free tier |
| **Render Static Sites** | Free (100GB/mo) | **₱0 / mo** ($0) | 100 GB / month bandwidth | Integrated with Render backend services | Moderate (Singapore region) | Convenient if hosting the API on Render, but lacks Cloudflare's edge speed |
| **Self-Hosted Nginx (Linux VPS)** | N/A (Included with VPS) | **₱0 extra** (part of VPS) | Bounded only by VPS transfer limit (1TB–4TB/mo) | Requires custom CI/CD or Docker multi-stage build | Low if VPS is located in Singapore / Tokyo | Great for all-in-one containerized stacks |

### 2.2 Recommendation for Frontends
Deploy **all three frontend web applications** (`apps/admin`, `apps/review-center`, and `apps/game`) to **Cloudflare Pages**:
* **Cost:** **₱0 / month ($0)** across all three applications.
* **Global CDN & DDoS Protection:** Board exam takers in the Philippines hit Cloudflare's local ISP peering points in Manila and Cebu, resulting in instantaneous page loads and minimal latency.
* **Custom Subdomains:**
  * `admin.boardquest.edu.ph` $\rightarrow$ `apps/admin`
  * `portal.boardquest.edu.ph` $\rightarrow$ `apps/review-center`
  * `play.boardquest.edu.ph` (or `app.boardquest.edu.ph`) $\rightarrow$ `apps/game` (BoardQuesters)

---

## 3. Deep Dive: Hosting Platforms for Backend API Compute

The backend service (`apps/api`) is an Express 5 application that also runs the **Agenda.js background job queue engine** (`agenda: ^6.2.5`).

> [!WARNING]
> **Critical Architectural Constraint: Persistent Runtime Required**  
> Because Agenda.js maintains active timer loops to execute scheduled database tasks (such as auto-submitting unsubmitted exams upon deadline expiration, regenerating student streaks, and monitoring question quotas), the backend **CANNOT** run on pure serverless platforms (like Vercel Functions or AWS Lambda) without splitting the architecture into standalone microservices. It requires a persistent Node.js runtime process (container or VPS).

### 3.1 Backend Compute Hosting Comparison Matrix

| Platform & Tier | Monthly Cost (USD) | Monthly Cost (PHP) | Specs (CPU / RAM) | Persistent Runtime? | Singapore Region (PH Latency)? | Strengths & Trade-offs |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Render.com (Starter)** | $7 / mo | **₱406 / mo** | 0.5 vCPU / 512 MB RAM | Yes (24/7, No sleep) | Yes (Singapore) | Zero-DevOps Git push deploys; straightforward logs; memory is tight for heavy bursts |
| **Render.com (Standard)** | $25 / mo | **₱1,450 / mo** | 1 vCPU / 2 GB RAM | Yes (24/7) | Yes (Singapore) | Production-ready for 500+ examinees; auto-restart and zero-downtime deploys |
| **DigitalOcean Droplet (Basic)** | $12 / mo | **₱696 / mo** | 1 vCPU / 2 GB RAM / 50GB SSD | Yes (Dedicated Linux) | Yes (Singapore SGP1) | Excellent price/performance; full root control; requires basic Linux/Docker maintenance |
| **DigitalOcean Droplet (Pro)** | $24 / mo | **₱1,392 / mo** | 2 vCPU / 4 GB RAM / 80GB SSD | Yes (Dedicated Linux) | Yes (Singapore SGP1) | Recommended VPS tier; easily runs Docker Compose (API + Agenda + Redis + Soketi) |
| **DigitalOcean App Platform** | $12 / mo | **₱696 / mo** | 1 vCPU / 1 GB RAM | Yes (Fully Managed) | Yes (Singapore SGP1) | Fully managed container PaaS; automated SSL and Git integration; no OS patching |
| **Railway.app** | ~$10 – $18 / mo | **₱580 – ₱1,044 / mo** | Dynamic vCPU / RAM | Yes | Yes (Southeast Asia) | Developer-friendly; usage-based micro-billing; automatic preview environments |
| **Hetzner Cloud VPS (CPX21)** | €8.50 / mo | **₱520 / mo** | 3 vCPU / 4 GB RAM / 80GB NVMe | Yes (Dedicated Linux) | Limited (Europe/US; adds 150ms ping unless proxied by CF) | Unbeatable raw horsepower per dollar; best for low-budget staging |
| **AWS Lightsail** | $10 / mo | **₱580 / mo** | 1 vCPU / 2 GB RAM / 60GB SSD | Yes (Managed VPS) | Yes (Singapore `ap-southeast-1`) | Predictable AWS billing; easy upgrade path to full AWS ecosystem |

---

## 4. End-to-End System Cost Scenarios

We have modeled four comprehensive deployment tiers tailored to distinct institutional operating stages:

```mermaid
flowchart LR
    Tier1["Tier 1: Capstone / Pilot<br/>₱0 – ₱406 / mo"] --> Tier4["Tier 4: Lean All-In-One VPS<br/>₱2,550 – ₱3,770 / mo"]
    Tier4 --> Tier2["Tier 2: Production Baseline<br/>₱6,800 – ₱9,600 / mo"]
    Tier2 --> Tier3["Tier 3: Enterprise Multi-Tenant<br/>₱20,800 – ₱32,500 / mo"]
```

---

### Scenario 1: Capstone Defense & Zero/Minimal Budget Pilot
* **Capacity:** 1 Review Center / Up to 75 simultaneous students
* **Target Audience:** Capstone Defense Panel, Dean validation demo, internal beta testing
* **Goal:** Maximum cost minimization while delivering a fully functional end-to-end system.

| Layer / Component | Chosen Solution | Monthly Cost (USD) | Monthly Cost (PHP) | Annual Cost (PHP) |
| :--- | :--- | :---: | :---: | :---: |
| **Admin Portal** | Cloudflare Pages (Free) | $0.00 | ₱0 | ₱0 |
| **Review Center Portal** | Cloudflare Pages (Free) | $0.00 | ₱0 | ₱0 |
| **BoardQuesters Client** | Cloudflare Pages (Free) | $0.00 | ₱0 | ₱0 |
| **Backend REST API + Agenda** | Render Web Service (Starter 512MB) | $7.00 | ₱406 | ₱4,872 |
| **Database Engine** | MongoDB Atlas Shared (M0 Free Tier) | $0.00 | ₱0 | ₱0 |
| **Distributed Cache** | Upstash Redis (Free Tier) | $0.00 | ₱0 | ₱0 |
| **Transactional Email** | Resend (Free Tier - 3,000 emails/mo) | $0.00 | ₱0 | ₱0 |
| **Real-Time WebSockets** | Pusher Channels (Sandbox Free - 100 conns) | $0.00 | ₱0 | ₱0 |
| **Media & Asset Storage** | Supabase Storage (Free Tier - 1GB) | $0.00 | ₱0 | ₱0 |
| **AI Question Synthesizer** | Google AI Studio (Gemini 1.5/2.0 Flash Free) | $0.00 | ₱0 | ₱0 |
| **Domain & SSL Security** | Cloudflare Free SSL + Namecheap .com / .edu | $1.72 | ₱100 | ₱1,200 |
| **TOTAL TIER 1 ESTIMATE** | **Fully Functional Pilot Stack** | **$8.72 / mo** | **₱506 / mo** | **₱6,072 / yr** |

---

### Scenario 2: Single Review Center Commercial Production
* **Capacity:** 1 Established Review Center / 300 to 800 active examinees
* **Target Audience:** Full academic licensure review season (e.g., SWU PHINMA MedTech Review)
* **Goal:** Commercial-grade reliability, SLA-backed managed database, automated backups, zero service sleep, and custom domain DKIM email deliverability.

| Layer / Component | Chosen Solution | Monthly Cost (USD) | Monthly Cost (PHP) | Annual Cost (PHP) |
| :--- | :--- | :---: | :---: | :---: |
| **Admin Portal** | Cloudflare Pages (Free CDN) | $0.00 | ₱0 | ₱0 |
| **Review Center Portal** | Cloudflare Pages (Free CDN) | $0.00 | ₱0 | ₱0 |
| **BoardQuesters Client** | Cloudflare Pages (Free CDN) | $0.00 | ₱0 | ₱0 |
| **Backend API + Agenda** | DigitalOcean Droplet (2 vCPU / 4GB RAM) or Render Std | $24.00 | ₱1,392 | ₱16,704 |
| **Database Engine** | MongoDB Atlas Dedicated M10 (Replica Set, 10GB, PITR) | $57.00 | ₱3,306 | ₱39,672 |
| **Distributed Cache** | Upstash Redis (Pay-as-you-go) | $3.00 | ₱174 | ₱2,088 |
| **Transactional Email** | Resend Pro (50,000 emails/mo, Custom DKIM domain) | $20.00 | ₱1,160 | ₱13,920 |
| **Real-Time WebSockets** | Pusher Channels Startup (500 peak connections) | $49.00 | ₱2,842 | ₱34,104 |
| **Media & Asset Storage** | Cloudflare R2 (10GB free + high-speed asset distribution) | $2.00 | ₱116 | ₱1,392 |
| **AI Question Synthesizer** | Google Gemini 1.5 Flash (Pay-as-you-go usage) | $5.00 | ₱290 | ₱3,480 |
| **Domain & Security** | Cloudflare Pro Domain ($20/mo) or Free + Domain Reg | $5.00 | ₱290 | ₱3,480 |
| **TOTAL TIER 2 ESTIMATE** | **Commercial Managed Cloud Stack** | **$165.00 / mo** | **₱9,570 / mo** | **₱114,840 / yr** |

> [!TIP]
> **Sub-optimization for Tier 2 (Open-Source Realtime Switch):**  
> If Pusher Channels ($49/mo) is swapped for self-hosted Soketi running on the DigitalOcean Droplet, the monthly operational cost drops from **₱9,570/month to ₱6,728/month (a 30% reduction)**.

---

### Scenario 3: Multi-Tenant Institutional Scale
* **Capacity:** 3 to 6 Partner Review Centers / 2,000 to 5,000 examinees
* **Target Audience:** Nationwide board review networks across multiple health science schools
* **Goal:** High concurrency tolerance, multi-zone database redundancy, advanced WAF, dedicated support.

| Layer / Component | Chosen Solution | Monthly Cost (USD) | Monthly Cost (PHP) | Annual Cost (PHP) |
| :--- | :--- | :---: | :---: | :---: |
| **All 3 Frontends** | Cloudflare Pages Pro / Enterprise Routing | $20.00 | ₱1,160 | ₱13,920 |
| **Backend Cluster** | DigitalOcean Kubernetes (2 Nodes @ 4GB RAM) or 2x VPS | $60.00 | ₱3,480 | ₱41,760 |
| **Database Engine** | MongoDB Atlas Dedicated M20/M30 (Read Replicas, 40GB) | $160.00 | ₱9,280 | ₱111,360 |
| **Distributed Cache** | Redis Cloud Dedicated / Upstash Pro | $20.00 | ₱1,160 | ₱13,920 |
| **Transactional Email** | Resend Scale / AWS SES Multi-domain (100k+ emails) | $50.00 | ₱2,900 | ₱34,800 |
| **Real-Time WebSockets** | Pusher Pro (2,000 peak connections) or Soketi Cluster | $99.00 | ₱5,742 | ₱68,904 |
| **Media & Asset Storage** | Cloudflare R2 / AWS S3 + CDN (100GB+ slides and exams) | $15.00 | ₱870 | ₱10,440 |
| **AI Question Pipelines** | Google Gemini API Batch Workflows | $20.00 | ₱1,160 | ₱13,920 |
| **Cloudflare Security WAF** | Cloudflare Business WAF + DDoS Rulesets | $25.00 | ₱1,450 | ₱17,400 |
| **TOTAL TIER 3 ESTIMATE** | **High-Availability Multi-Tenant Stack** | **$469.00 / mo** | **₱27,202 / mo** | **₱326,424 / yr** |

---

### Scenario 4: The Lean "All-in-One Docker" VPS Architecture (Startup Sweet-Spot)
* **Capacity:** 1 to 2 Review Centers / 500 to 1,500 active examinees
* **Architecture:** A single high-performance Linux VPS (Singapore region) running Docker Compose, fronted by Cloudflare CDN for all frontend caching and SSL termination.
* **Containers Running on VPS:**
  * `nginx`: High-performance HTTP/2 reverse proxy, gzip/brotli compression, SSL offloader.
  * `boardquest_api`: Express 5 + TypeScript + Agenda.js worker (`apps/api`).
  * `boardquest_mongo`: MongoDB 7.0 Community container with dedicated Docker volume.
  * `boardquest_redis`: Redis 7 Alpine cache and rate-limiter container.
  * `boardquest_soketi`: Soketi WebSocket container (100% Pusher API drop-in replacement).
  * Automated cron: Nightly `mongodump` encrypted and uploaded to Cloudflare R2 ($0 egress).

| Layer / Component | Chosen Solution | Monthly Cost (USD) | Monthly Cost (PHP) | Annual Cost (PHP) |
| :--- | :--- | :---: | :---: | :---: |
| **Frontends (Admin, RC, BQ)** | Cloudflare Pages (Free Edge CDN) | $0.00 | ₱0 | ₱0 |
| **Unified VPS Compute** | DigitalOcean / Linode / Hostinger (4 vCPU, 8GB RAM, 100GB NVMe) | $28.00 | ₱1,624 | ₱19,488 |
| **Database & Cache** | Containerized MongoDB 7.0 + Redis 7 on VPS | $0.00 | ₱0 | ₱0 |
| **Real-Time WebSockets** | Containerized Soketi (Pusher protocol replacement) | $0.00 | ₱0 | ₱0 |
| **Transactional Email** | Resend Pro (50,000 emails/mo) | $20.00 | ₱1,160 | ₱13,920 |
| **Backup Storage** | Cloudflare R2 (Offsite encrypted daily database dumps) | $1.50 | ₱87 | ₱1,044 |
| **AI Question Synthesizer** | Google Gemini 1.5 Flash (Pay-as-you-go) | $5.00 | ₱290 | ₱3,480 |
| **Domain Registration** | Namecheap .com / PH registry | $1.72 | ₱100 | ₱1,200 |
| **TOTAL TIER 4 ESTIMATE** | **High-Efficiency Lean VPS Stack** | **$56.22 / mo** | **₱3,261 / mo** | **₱39,132 / yr** |

> [!NOTE]
> **Why Scenario 4 is the Capstone Team's Strongest Commercial Strategy:**  
> For only **₱3,261 per month ($56/mo)**, this architecture delivers dedicated server capacity, private database persistence, uncapped WebSocket connections via Soketi, and 50,000 reliable emails via Resend. It provides the exact performance profile of Scenario 2 at one-third the price.

---

## 5. Cost-per-Student & Unit Economics Analysis

To demonstrate economic viability in capstone defenses and partner negotiations, cloud infrastructure costs must be evaluated on a **per-examinee** basis:

| Operating Tier | Monthly Cloud Cost | Active Examinee Capacity | Monthly Cloud Cost per Student | 5-Month Review Season Cost per Student |
| :--- | :---: | :---: | :---: | :---: |
| **Scenario 1 (Pilot)** | ₱506 / mo | 75 students | **₱6.75 / student** | **₱33.75 / student** |
| **Scenario 2 (Managed Production)** | ₱9,570 / mo | 500 students | **₱19.14 / student** | **₱95.70 / student** |
| **Scenario 3 (Enterprise Scale)** | ₱27,202 / mo | 3,000 students | **₱9.07 / student** | **₱45.35 / student** |
| **Scenario 4 (Lean Docker VPS)** | ₱3,261 / mo | 500 students | **₱6.52 / student** | **₱32.60 / student** |

### Benchmark Against Traditional Paper Mock Exams:
* Traditional paper mock board exams cost an average of **₱250 – ₱350 per student** in paper, ink, Scantron sheets, machine maintenance, and faculty manual grading labor.
* Operating BoardQuest digitally via **Scenario 4 costs only ₱32.60 per student** for an entire 5-month review season—generating an **87% to 90% direct cost saving** per examinee while providing real-time item analytics, Bloom's Taxonomy breakdowns, and gamified study incentives.

---

## 6. Implementation & Cost Optimization Roadmap

```mermaid
flowchart TD
    M1["Milestone 1: Pilot & Capstone Defense<br/>(Weeks 1 – 4)<br/>Stack: Scenario 1 (Cloudflare Pages + Render Starter + Atlas M0)<br/>Budget: ₱506 / month"]
    M2["Milestone 2: Commercial Launch Preparation<br/>(Weeks 5 – 8)<br/>Stack: Migrate to Scenario 4 (VPS Docker + Soketi + Resend Pro)<br/>Budget: ₱3,261 / month"]
    M3["Milestone 3: Institutional Scale<br/>(Month 4+)<br/>Stack: Scenario 2 Managed Atlas M10 or Multi-Node VPS<br/>Budget: ₱6,800 – ₱9,570 / month"]

    M1 --> M2 --> M3
```

1. **Step 1 (Immediate - Pilot / Capstone Defense):**
   * Host `apps/admin`, `apps/review-center`, and `apps/game` on **Cloudflare Pages** (₱0).
   * Host `apps/api` on **Render Starter** ($7 / ₱406/mo) to keep the Agenda job worker awake without cold starts.
   * Use **MongoDB Atlas M0** (Free) and **Upstash Redis** (Free) with **Resend Free** (3,000 emails/mo).
   * Total outlay: **~₱500 / month**.
2. **Step 2 (Commercial Onboarding of First Review Center):**
   * Provision a Singapore-based **DigitalOcean / Hostinger VPS** ($24–$28/mo).
   * Run Docker Compose containing API, MongoDB 7.0, Redis, and Soketi.
   * Upgrade Resend to **Resend Pro ($20/mo)** for custom domain DKIM and 50k monthly emails.
   * Total outlay: **~₱3,260 / month**.
3. **Step 3 (Expansion to Multiple Review Centers):**
   * If database administration needs to be offloaded, migrate the database layer to **MongoDB Atlas M10 Dedicated** ($57/mo).
   * Activate Cloudflare Pro ($20/mo) for enhanced DDoS filtering during high-stakes national mock exams.
   * Total outlay: **~₱9,570 / month**.

---

*Authored by the BoardQuest Engineering & Research Team (November 2026).*
