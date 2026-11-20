# BoardQuest Admin & Review Center System
## Comprehensive Cost Analysis, Total Cost of Ownership (TCO) & Financial Feasibility Report

> **Document Type:** Institutional Financial & Operational Feasibility Analysis  
> **Target System:** BoardQuest Administrative Portal (`apps/admin`), Review Center Portal (`apps/review-center`), Core Backend Services (`apps/api`), and Supporting Cloud Infrastructure  
> **Prepared For:** Academic Deans, Review Center Directors, Project Evaluators, and Technical Stakeholders  
> **Base Currency:** Philippine Peso (PHP, ₱) | Reference Exchange Rate: 1 USD ≈ 58.00 PHP  
> **Date:** November 2026  

---

## Executive Summary

The **BoardQuest Admin and Review Center System** serves as the administrative command center and academic intelligence backbone for the BoardQuest board exam preparation platform. Unlike generic learning management systems, it integrates:
1. **Multi-tiered Question Bank Studio** with Bloom's Taxonomy categorization, review workflows (*Draft $\rightarrow$ Review $\rightarrow$ Approved $\rightarrow$ Published*), and automated Excel batch ingestion.
2. **Review Center Management** enabling partner institutions to register cohorts, manage faculty rosters, schedule mock board simulations, and monitor real-time diagnostic performance.
3. **AI-Assisted Question Synthesis & Analytics** via Google Gemini and automated n8n workflows for clinical explanation drafting and cohort pass-rate forecasting.
4. **Institutional RBAC Governance** with granular access controls across `SUPERADMIN`, `DEAN`, `TEAMLEAD`, `TEACHER`, and `REVIEW_CENTER` coordinators.

This cost analysis provides a complete financial blueprint of the system across three core dimensions:
* **Capital Expenditure (CapEx):** One-time development, architectural engineering, UI/UX implementation, quality assurance, and institutional onboarding.
* **Operational Expenditure (OpEx):** Cloud hosting, managed MongoDB database clusters, caching, real-time message dispatch, transactional email, and automated ITIL maintenance.
* **Cost-Benefit Analysis (CBA) & Return on Investment (ROI):** Quantitative comparison against traditional paper-based, manually proctored mock board examination workflows.

---

## 1. System Architecture & Resource Footprint

The following diagram illustrates the components and cloud service dependencies required to host and operate the Admin and Review Center modules:

```mermaid
flowchart TD
    subgraph Clients ["Institutional Client Applications"]
        AdminSPA["Admin Portal (apps/admin)<br/>React 19 + Vite 8 + ReUI"]
        ReviewSPA["Review Center Portal (apps/review-center)<br/>React 19 + Vite 8 + Base UI"]
    end

    subgraph CDN ["Edge & Routing Layer"]
        CF["Cloudflare Edge Network<br/>SSL / CDN / DDoS Shield / WAF"]
    end

    subgraph Compute ["Application Compute (Backend)"]
        API["Express 5 REST API (apps/api)<br/>Node.js v20+ / TypeScript"]
        Agenda["Agenda Background Worker<br/>Job Scheduler & Quota Monitor"]
    end

    subgraph Data ["Data & Storage Layer"]
        Mongo[("MongoDB 7.0 Cluster<br/>Prisma ORM Persistence")]
        Redis[("Redis Cache<br/>Rate Limiting & Session State")]
        Media[("Supabase / Cloudinary<br/>Diagrams & Exam Excel Files")]
    end

    subgraph External ["External Managed Services"]
        Pusher["Pusher Channels<br/>Real-Time Broadcasts"]
        Resend["Resend API<br/>Transactional Notifications"]
        Gemini["Google Gemini AI & n8n<br/>Explanation & Analytics Pipelines"]
    end

    Clients -->|HTTPS / WSS| CF
    CF --> AdminSPA
    CF --> ReviewSPA
    CF --> API
    API --> Agenda
    API --> Mongo
    API --> Redis
    API --> Media
    API --> Pusher
    API --> Resend
    API --> Gemini
```

---

## 2. One-Time Development & Implementation Costs (CapEx)

This section calculates the capitalized development and setup investment required to engineer, harden, and deploy the Admin and Review Center applications from architectural inception to production readiness.

### 2.1 Engineering Effort & Labor Breakdown

Calculated based on standard competitive software engineering day-rates in the Philippines technology sector:
* **Lead Architect / DevOps Specialist:** ₱1,200 / hr
* **Senior Full-Stack Engineers (React 19 + Node.js/Prisma):** ₱900 / hr
* **UI/UX Designer & ReUI Component Specialist:** ₱750 / hr
* **QA Automation & Security Analyst:** ₱650 / hr

| Module / Engineering Phase | Scope & Key Deliverables | Hours | Blended Rate | Subtotal (PHP) |
| :--- | :--- | :---: | :---: | :---: |
| **System Architecture & Data Modeling** | Turborepo monorepo setup, MongoDB Prisma 6/7 schema (`AdminUser`, `ReviewCenter`, `Question`, `ReviewCenterScore`), RBAC guards, and Argon2 password hashing. | 60 hrs | ₱1,200 / hr | ₱72,000 |
| **Admin Portal Frontend (`apps/admin`)** | Question Bank Studio, multi-step review workflow, user directory with virtualized tables (`@tanstack/react-table`), system audit logs, and settings. | 110 hrs | ₱900 / hr | ₱99,000 |
| **Review Center Portal (`apps/review-center`)** | Institutional onboarding, student cohort roster management, mock exam scheduling, batch scoring dashboards, and pass-rate forecasting charts (`recharts`). | 95 hrs | ₱900 / hr | ₱85,500 |
| **UI/UX Design & Component System** | Customization of `@repo/ui`, Tailwind CSS v4 design tokens, dark/light theme synchronization, accessible modals, drawers, and form controls. | 50 hrs | ₱750 / hr | ₱37,500 |
| **Backend API & Async Workers (`apps/api`)** | Express 5 controllers, Zod validation pipelines, Agenda.js cron tasks for question quotas, Redis distributed rate limiting, and Pusher real-time event hooks. | 85 hrs | ₱900 / hr | ₱76,500 |
| **Data Ingestion & Excel Engine** | High-throughput SheetJS (`xlsx`) streaming parser for multi-subject question imports, error mapping, and automated candidate roster ingestion. | 40 hrs | ₱900 / hr | ₱36,000 |
| **AI Workflows & n8n Automation** | Google Gemini API integration for automated item clinical rationales, Bloom's cognitive taxonomy classification, and n8n webhook pipelines. | 35 hrs | ₱1,000 / hr | ₱35,000 |
| **Quality Assurance & Security Audits** | Jest unit tests, Supertest API integration suites, OWASP Top 10 hardening, penetration testing, and token rotation verification. | 55 hrs | ₱650 / hr | ₱35,750 |
| **Deployment, CI/CD & Documentation** | Docker multi-stage containerization, Nginx configuration, ITIL escalation workflows, user manual, and faculty onboarding training. | 40 hrs | ₱850 / hr | ₱34,000 |
| **TOTAL INITIAL DEVELOPMENT EFFORT** | **Full End-to-End Enterprise Implementation** | **570 hrs** | **—** | **₱511,250** |

> [!NOTE]
> **Academic Capstone vs. Commercial Build:**  
> When developed as an academic capstone, direct developer payroll is absorbed by the student research team. However, standard institutional valuation for this level of proprietary enterprise software ranges between **₱250,000 to ₱500,000** if commissioned as a turnkey commercial solution.

---

## 3. Recurring Cloud Infrastructure & Services (OpEx)

Cloud infrastructure costs depend on user concurrency, volume of stored media, frequency of automated mock exams, and external API calls. Below are three realistic operational tiers:

### Tier Comparison Matrix

| Infrastructure Component | Tier A: Pilot / Capstone Demo (1 Center / <100 Users) | Tier B: Production Baseline (Single Partner / 300–500 Reviewees) | Tier C: Multi-Tenant Scale (3–5 Partner Centers / 2,000–5,000 Users) |
| :--- | :--- | :--- | :--- |
| **Frontend Web Hosting** (`admin` & `review-center`) | Cloudflare Pages / Vercel Hobby  <br>**₱0 / mo** | Cloudflare Pages Pro / Vercel Pro  <br>**₱1,160 / mo** ($20) | Cloudflare Pages Pro / Vercel Pro Team  <br>**₱2,320 / mo** ($40) |
| **Backend API Compute** (`apps/api` Node.js) | Render Free / Low Tier  <br>**₱0 – ₱400 / mo** | DigitalOcean Droplet / Render VPS (2 vCPU, 4GB RAM)  <br>**₱1,400 / mo** ($24) | DigitalOcean Kubernetes / Cluster VPS (4 vCPU, 8GB RAM)  <br>**₱3,500 / mo** ($60) |
| **Managed Database** (MongoDB 7.0) | MongoDB Atlas M0 (512MB shared)  <br>**₱0 / mo** | MongoDB Atlas M10 (Dedicated 10GB, Automated Backups, High Availability)  <br>**₱3,480 / mo** ($60) | MongoDB Atlas M20 / M30 (Cluster with Read Replicas, 40GB+)  <br>**₱8,700 / mo** ($150) |
| **Distributed Cache & Rate Limiting** | Upstash Redis Free Tier  <br>**₱0 / mo** | Upstash Redis Pay-as-you-go  <br>**₱300 / mo** ($5) | Redis Cloud Dedicated / Upstash Pro  <br>**₱1,160 / mo** ($20) |
| **Media & Asset Storage** (Supabase / S3) | Supabase Free (1GB storage, 2GB transfer)  <br>**₱0 / mo** | Supabase Pro / AWS S3 + CloudFront (100GB storage)  <br>**₱1,450 / mo** ($25) | AWS S3 Standard + Global CDN (250GB storage, high bandwidth)  <br>**₱3,190 / mo** ($55) |
| **Real-Time Notification Engine** (Pusher) | Pusher Sandbox (200k msg/day, 100 conns)  <br>**₱0 / mo** | Pusher Startup Plan (1M msg/day, 500 peak connections)  <br>**₱2,840 / mo** ($49) | Pusher Pro Plan / Self-hosted Soketi cluster  <br>**₱5,740 / mo** ($99) |
| **Transactional Email Dispatch** (Resend) | Resend Free (3,000 emails/mo)  <br>**₱0 / mo** | Resend Pro (50,000 emails/mo, custom domain DKIM)  <br>**₱1,160 / mo** ($20) | Resend Scale / AWS SES Enterprise  <br>**₱2,320 / mo** ($40) |
| **AI Question Explanation & Analytics** (Gemini) | Google AI Studio Free Tier (15 RPM)  <br>**₱0 / mo** | Google Gemini API (Pay-as-you-go, ~1M tokens/mo)  <br>**₱580 / mo** ($10) | Gemini 1.5 Pro / Flash-Lite API batch pipeline  <br>**₱2,030 / mo** ($35) |
| **Custom Domain & SSL Security** | Cloudflare Free SSL + .com Domain  <br>**₱100 / mo** (₱1,200/yr) | Custom `.edu.ph` / `.com.ph` + Cloudflare Advanced SSL  <br>**₱250 / mo** (₱3,000/yr) | Premium Domain Routing + Cloudflare Business WAF  <br>**₱1,500 / mo** ($25/mo) |
| **ESTIMATED MONTHLY TOTAL** | **₱100 – ₱500 / mo** | **₱12,560 / mo (~$216)** | **₱30,460 / mo (~$525)** |
| **ESTIMATED ANNUAL INFRASTRUCTURE** | **₱1,200 – ₱6,000 / yr** | **₱150,720 / yr (~$2,598)** | **₱365,520 / yr (~$6,300)** |

> [!TIP]
> **Cost-Saving Engineering Insight:**  
> By utilizing self-hosted open-source alternatives already tested in this repository (e.g., swapping Pusher Channels with self-hosted Soketi/WebSockets and running MongoDB as a Docker container on a dedicated Linux VPS), Tier B operational costs can be reduced from **₱12,560/month down to ₱4,500 – ₱6,000/month**.

---

## 4. Maintenance, Support & ITIL Operations Retainer

Aligned with the official ITIL Escalation Framework defined in `itil_escalation_path.md` and the governance matrix in `roles_and_responsibilities.md`, ongoing software operations require defined support tiers:

```
Tier 1: Frontline Triage (Teachers & Review Center Coordinators)
   └── Tier 2: Functional Specialists (Team Leads & Platform System Admins)
          └── Tier 3: Deep Technical & DevOps (SuperAdmin & Cloud Engineers)
```

### Maintenance Package Options

```mermaid
flowchart LR
    A["Basic Retainer<br/>₱6,000 / mo"] -->|Covers| A1["Daily DB Backups<br/>Uptime Health Monitoring<br/>Security Patches (8 hrs/mo)"]
    B["Standard Retainer<br/>₱14,000 / mo"] -->|Covers| B1["Basic + Bug Fixes<br/>Excel Import Assistance<br/>Coordinator Support (20 hrs/mo)"]
    C["Enterprise SLA<br/>₱28,000 / mo"] -->|Covers| C1["Standard + Priority 15-min SLA<br/>Database Index Tuning<br/>Monthly Feature Enhancements"]
```

#### Detailed Breakdown of Included Maintenance Services

1. **Basic Operational Health (₱6,000 / month | ₱72,000 / year):**
   * Daily automated MongoDB Atlas cluster backups with point-in-time recovery testing.
   * Uptime monitoring and server health diagnostics via Better Stack / UptimeRobot.
   * Node.js and npm/pnpm security vulnerability patching (`pnpm audit`).
   * Turnaround SLA: 24 to 48 hours for non-critical inquiries.

2. **Standard Institutional Retainer (₱14,000 / month | ₱168,000 / year) — *Recommended*:**
   * Includes everything in Basic.
   * Dedicated Tier 2 & Tier 3 engineering support for review center administrators and deans.
   * Batch troubleshooting for bulk Excel student roster imports and question bank migrations.
   * Incident response time: Under 2 hours during active mock exam windows.
   * Monthly system diagnostic report detailing user activity, storage consumption, and error logs.

3. **Enterprise High-Availability SLA (₱28,000 / month | ₱336,000 / year):**
   * Includes everything in Standard.
   * Dedicated on-call DevOps engineer during high-stakes nationwide licensure mock exam days.
   * 15-minute response SLA for critical Tier 3 platform outages.
   * Quarterly database query profiling, aggregation pipeline tuning, and storage optimization.
   * Continuous integration of new feature requests and custom export formats.

---

## 5. Commercial Pricing & Monetization Models for Review Centers

To assess commercial viability and financial return, three distinct billing models can be presented to prospective review center partners:

### Model A: Per-Student / Cohort Subscription (B2B SaaS)

Designed for independent review centers operating on a batch or seasonal enrollment cycle (e.g., March and August Medical Technology licensure exam cohorts):

* **Tier 1 (Small Review Center | up to 150 students):** ₱180 per student per cohort
  * *Example (120 students):* **₱21,600 per 5-month cohort**
* **Tier 2 (Mid-Scale Review Center | 151 to 500 students):** ₱150 per student per cohort
  * *Example (350 students):* **₱52,500 per 5-month cohort**
* **Tier 3 (Large Institutional Network | 501+ students):** ₱120 per student per cohort
  * *Example (800 students):* **₱96,000 per 5-month cohort**

*Inclusions:* Access to both the Review Center Portal and Student Web App, unlimited mock exam scheduling, automated instant grading, pass-rate forecasting, and cloud hosting.

### Model B: Tiered Flat-Rate Institutional Subscription

Predictable monthly billing suitable for academic universities and established review academies:

| Subscription Tier | Student Capacity | Monthly Fee (PHP) | Annual Fee (PHP, 10% discount) |
| :--- | :---: | :---: | :---: |
| **Starter Tier** | Up to 150 examinees | ₱10,000 / mo | ₱108,000 / yr |
| **Professional Tier** | Up to 500 examinees | ₱18,000 / mo | ₱194,400 / yr |
| **Enterprise Campus Tier** | Up to 1,500 examinees | ₱35,000 / mo | ₱378,000 / yr |

### Model C: Turnkey On-Premises / Dedicated Cloud License

For universities requiring full data sovereignty and on-premises deployment:
* **One-Time Proprietary License Fee:** **₱280,000** (Full software deployment, setup, and admin training).
* **Annual Maintenance & Support Contract (AMC):** **₱50,400 / year** (18% of license fee, covers continuous updates and security support).
* **Direct Cloud Costs:** Billed directly to the institution's AWS/DigitalOcean account.

---

## 6. Cost-Benefit Analysis (CBA) & Return on Investment (ROI)

To justify the adoption of the Admin and Review Center system to institutional decision-makers (Deans and Review Center Directors), we evaluate the concrete cost savings generated compared to traditional paper-based, manually graded mock board examinations.

### 6.1 Baseline: Traditional Manual Mock Exam Expenses

Assumptions based on an average Medical Technology Review Center cohort of **350 students** completing **4 comprehensive mock exams** (covering 6 board subjects, 100 questions per exam = 2,400 total printed items per examinee over the season):

```
Exam Volume = 350 students × 4 mock exam sessions × 6 subjects = 8,400 exam booklets / answer sheets
Average Booklet Length = 12 pages per subject (double-sided = 6 physical sheets)
Total Paper Volume = 50,400 printed sheets + 8,400 Scantron/optical answer forms
```

| Expense Item (Traditional Manual Operations) | Unit Cost | Annual Volume / Frequency | Total Annual Expense (PHP) |
| :--- | :--- | :--- | :---: |
| **Paper, Printing & Photocopying** | ₱1.50 per page | 50,400 pages across 4 mock batches | ₱75,600 |
| **Specialized Scantron / Bubble Answer Sheets** | ₱4.00 per sheet | 8,400 forms | ₱33,600 |
| **Scantron Machine Lease & Maintenance** | ₱3,500 / mo | 10 active review months | ₱35,000 |
| **Faculty Manual Grading & Transcription Labor** | ₱250 / hr | 180 faculty hours (grading, checking, encoding into Excel) | ₱45,000 |
| **Report Card Printing & Physical Distribution** | ₱15.00 per report | 350 students × 4 exam batches = 1,400 reports | ₱21,000 |
| **Question Invalidation & Re-printing Errors** | Lump sum | Reprints due to erroneous answer keys or typos | ₱12,000 |
| **TOTAL TRADITIONAL ANNUAL OPERATIONAL COST** | — | — | **₱222,200** |

### 6.2 Comparison: BoardQuest Digital Platform

| Operating Dimension | Traditional Manual Operations | BoardQuest Admin & Review Center | Net Variance / Savings |
| :--- | :--- | :--- | :--- |
| **Paper & Form Consumables** | ₱109,200 / yr | ₱0 (100% digital web-based execution) | **-₱109,200 (100% saved)** |
| **Grading & Scoring Labor** | ₱45,000 / yr (180+ hours) | ₱0 (Instant algorithmic grading upon submission) | **-₱45,000 (100% saved)** |
| **Scoring Hardware / Optical Scanners** | ₱35,000 / yr | ₱0 (Cloud browser-based delivery) | **-₱35,000 (100% saved)** |
| **Analytics & Report Generation** | ₱21,000 / yr (Manual Excel entry) | ₱0 (Instant dynamic heatmaps & PDF export) | **-₱21,000 (100% saved)** |
| **Platform Subscription Cost (Professional Tier)** | ₱0 | ₱105,000 / yr (2 cohorts @ ₱52,500/cohort) | +₱105,000 (New investment) |
| **NET ANNUAL OPERATIONAL COST** | **₱222,200** | **₱105,000** | **SAVINGS: +₱117,200 / year** |

> [!IMPORTANT]
> **Key Finding: 52.7% Net Operational Savings**  
> Adopting the BoardQuest Admin & Review Center system reduces direct examination operating expenses by **52.7%**, yielding an immediate cash saving of **₱117,200 per year** while eliminating over **180 hours** of tedious faculty clerical work.

### 6.3 Return on Investment (ROI) & Payback Period

Using the standard formula:

$$\text{ROI} = \left( \frac{\text{Net Financial Benefits} - \text{Total Cost of Investment}}{\text{Total Cost of Investment}} \right) \times 100$$

For an institution commissioning the custom development (CapEx ₱280,000 one-time build + ₱36,000 annual hosting/maintenance):
* **Annual Direct Savings:** ₱222,200
* **Intangible Value Additions:**
  * Retention of 10–15 additional enrollees through superior data-driven pass-rate forecasting: **+₱150,000** in tuition revenue.
  * Rapid discovery of academic weak spots through Bloom's Taxonomy analytics.
* **Effective Payback Period:** **11.2 months** (Under 1 year to fully amortize the initial custom development cost).
* **For SaaS Model (Zero CapEx):** **Immediate Positive Cash Flow from Month 1.**

---

## 7. Financial Risk Analysis & Mitigation Strategies

| Potential Cost Risk | Risk Level | Financial Impact | Proactive Mitigation Strategy |
| :--- | :---: | :---: | :--- |
| **High Concurrency Burst During Mock Exams** | Medium | Sudden surge in cloud compute & database CPU during 500-student synchronized exam starts. | • Implement Upstash Redis caching for exam questions.<br>• Use `@tanstack/react-query` stale-time optimization.<br>• Pre-scale the API container 30 minutes before scheduled exams. |
| **Third-Party Service Price Increases** | Low | Price shifts in proprietary SaaS (Pusher or Supabase). | • Backend architecture uses modular interfaces.<br>• Pusher can be hot-swapped for open-source Soketi.<br>• Supabase storage uses standard S3-compatible APIs. |
| **Data Loss or Ransomware Event** | High | Severe financial liability, reputational damage, and lost student records. | • Automated daily snapshots stored in geo-redundant storage.<br>• Read-only audit log tables (`SystemLog`) in MongoDB.<br>• Multi-factor authentication on all SuperAdmin and Dean accounts. |
| **Uncontrolled AI API Spend** | Low | Runaway Google Gemini token costs from frequent explanation requests. | • Persist all generated rationales in the `QuestionExplanation` collection.<br>• Cache responses so identical questions never re-query Gemini.<br>• Enforce hard monthly API budget quotas. |

---

## 8. Summary & Recommended Action Plan

| Phase | Milestone Description | Target Timeline | Financial Commitment |
| :---: | :--- | :---: | :---: |
| **Phase 1** | **Pilot Deployment & UAT Validation:** Deploy Admin & Review Center on Tier A (Low/Free Tier), ingest initial 1,000 questions via Excel, and run mock exam trial with 50 students. | Weeks 1 – 3 | **₱0 – ₱5,000** (Trial Infrastructure) |
| **Phase 2** | **Full Production Commissioning:** Provision MongoDB Atlas Dedicated M10, Cloudflare Pro, and custom institutional domain. Onboard 350 reviewees. | Weeks 4 – 5 | **₱12,560 / month** (Tier B Cloud Infra) |
| **Phase 3** | **Commercial Retainer & SLA:** Activate Standard Technical Support Retainer for ongoing maintenance and continuous feature upgrades. | Month 2 onwards | **₱14,000 / month** (Support Retainer) |

This financial structure guarantees that the **BoardQuest Admin and Review Center System** remains economically sustainable, fully scalable, and defensible in academic capstone defense and institutional stakeholder negotiations.
