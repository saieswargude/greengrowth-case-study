# GreenGrowth — Tax Platform Prototype

Interactive prototype for the GreenGrowth CPAs AI Engineer case study (all 10 challenges).

**Brand note:** Uses the GreenGrowth name for the assignment. The logo mark and imagery are original stand-ins and are not copied from greengrowthcpas.com.

## Live demo

**https://greengrowth-case-study.vercel.app**

## Repository

**https://github.com/saieswargude/greengrowth-case-study**

## Run locally

```bash
npm install
npm run dev
```

Open http://127.0.0.1:5173

## Challenge map

| # | Challenge | Location |
|---|-----------|----------|
| 01 | Source document traceability | **Return review** → select a field |
| 02 | Client & CPA collaboration | **Messages** |
| 03 | Where to start | **Overview** → Enter client portal |
| 04 | Context-preserving navigation | Breadcrumbs and related links |
| 05 | Role-aware experiences | **Overview** demo control room (+ firm **View as**) |
| 06 | Return status & progress | **Return status** |
| 07 | Actionable dashboard | **Work queue** |
| 08 | Clickable vs editable | **Field states** (firm session) |
| 09 | Complexity made navigable | **Documents** (firm session) |
| 10 | Trustworthy AI | Return review AI trust panel |

## Roles & portal separation

- **Overview** is the demo control room (no real login).
- **Client portals** lock firm tools: nav + route guards. Use **Leave portal** to exit.
- **Firm sessions** use **View as** to switch staff/client personas.
- Seasonal staff can open a **personal return** without full firm chrome until they return.

## Real vs simulated

| Component | Status |
|-----------|--------|
| Prioritization scoring | Implemented (deterministic logic on mock data) |
| Role switching, filters, accept/correct, messaging UI | Implemented |
| Accept/Correct persistence | Implemented (browser localStorage) |
| Status/queue reflect upload & review-complete | Implemented (localStorage session overlays) |
| Fully openable returns | Maya Chen, Jordan Hale, Priya Nguyen, Sam Ortiz, Elena Weiss |
| Document unblock demo | Simulated Form 1098 upload on Priya Nguyen |
| Correction diff | AI proposed → You set retained after Correct |
| Client/firm session separation | Implemented in shell (not real auth) |
| OCR, LLM inference, authentication, server persistence | Simulated |

## Stack

Vite · React 19 · TypeScript · React Router
