# QueryBoard — Restart & Launch Plan

The entire QueryBoard project (Conversational AI Dashboard Builder) was already built in a previous session. Both backend and frontend code are complete. The goal now is to **restart the dev environment**, verify everything works, and fix any issues.

## Current State

| Layer | Status | Files |
|-------|--------|-------|
| **Backend** (FastAPI) | ✅ Complete | [main.py](file:///c:/Users/gaura/GFG%20Hack1/backend/main.py), [llm_engine.py](file:///c:/Users/gaura/GFG%20Hack1/backend/llm_engine.py), [database.py](file:///c:/Users/gaura/GFG%20Hack1/backend/database.py), [chart_selector.py](file:///c:/Users/gaura/GFG%20Hack1/backend/chart_selector.py), [csv_loader.py](file:///c:/Users/gaura/GFG%20Hack1/backend/csv_loader.py), [requirements.txt](file:///c:/Users/gaura/GFG%20Hack1/backend/requirements.txt) |
| **Frontend** (Next.js 15 + TailwindCSS 4) | ✅ Complete | Landing page, Dashboard page, 5 components ([ChartCard](file:///c:/Users/gaura/GFG%20Hack1/frontend/src/components/ChartCard.js#198-292), [ChatSidebar](file:///c:/Users/gaura/GFG%20Hack1/frontend/src/components/ChatSidebar.js#5-166), [Dashboard](file:///c:/Users/gaura/GFG%20Hack1/frontend/src/components/Dashboard.js#6-165), [SkeletonLoader](file:///c:/Users/gaura/GFG%20Hack1/frontend/src/components/SkeletonLoader.js#13-97), [UploadModal](file:///c:/Users/gaura/GFG%20Hack1/frontend/src/components/UploadModal.js#6-287)) |
| **API Proxy** | ✅ Configured | [next.config.mjs](file:///c:/Users/gaura/GFG%20Hack1/frontend/next.config.mjs) rewrites `/api/*` → `localhost:8000` |

## Proposed Steps

### 1. Clean up stale state
- Delete any old SQLite database (`backend/data/queryboard.db`) so uploads start fresh

### 2. Install & start backend
```bash
cd backend
pip install -r requirements.txt
python main.py
```
Backend will run on `http://localhost:8000`.

### 3. Install & start frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend will run on `http://localhost:3000`.

### 4. Fix any issues found during startup

---

## Verification Plan

### Browser Testing
1. Open `http://localhost:3000` → Verify **landing page** renders (hero, input bar, example chips, features section)
2. Click **"Upload CSV"** → Verify upload modal appears with drag-and-drop zone
3. Upload a test CSV → Verify table preview shows with schema pills and row count
4. Click **"Start asking questions"** → Verify redirect to `/dashboard`
5. Type a query (e.g., "Show me total revenue") → Verify:
   - Loading skeleton appears with progress steps
   - Charts render (bar/line/pie/KPI cards)
   - Chat sidebar shows conversation history
   - Summary banner shows with "View SQL" and "View raw data" toggles
6. Send a **follow-up question** → Verify dashboard updates
7. Click **Export** → Verify CSV downloads
8. **Resize browser** → Verify responsive layout (sidebar collapses, charts stack)
