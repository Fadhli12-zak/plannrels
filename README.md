# Planner 2027 — React + Node.js + Supabase (Monorepo)

Versi upgrade dari HTML statis ke **React (Vite)** + **Node.js (Express)** dengan database & storage tetap di **Supabase**.
- **Tampilan & styling 100% sama** dengan `d:\CodeProj\plannera\index.html` (frosted glass, pegunungan SVG, Fraunces/Manrope/Doto, animasi, semua 14 tab).
- **Tanpa konfirmasi email** saat daftar akun (ditangani langsung di backend Node.js via Supabase Admin API).
- **Session login 7 hari (1 minggu)** otomatis tersimpan via JWT.

## Struktur Folder
```
plannera-app/
├── backend/     # Node.js + Express API (port 4000)
└── frontend/    # React + Vite PWA (port 5173)
```

## Cara Setup & Jalankan

### 1. Isi `backend/.env`
Copy `backend/.env.example` menjadi `backend/.env`, lalu isi:
- `SUPABASE_URL`: `https://sfqugmnwqkedswigazzt.supabase.co`
- `SUPABASE_ANON_KEY`: Publishable key (`sb_publishable_...`)
- `SUPABASE_SERVICE_ROLE_KEY`: Secret key (`sb_secret_...`) dari **Supabase Dashboard → Settings → API Keys → Secret keys** *(AMAN di backend, jangan pernah ditaruh di frontend!)*
- `JWT_SECRET`: string acak panjang (bebas)

### 2. Install & Jalankan
```powershell
cd d:\CodeProj\plannera-app
npm run install:all

# Terminal 1 — Backend
npm run dev:backend

# Terminal 2 — Frontend
npm run dev:frontend
```
Lalu buka `http://localhost:5173`.
