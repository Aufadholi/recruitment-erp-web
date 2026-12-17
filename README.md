# Recruitment ERP Web

Aplikasi web backoffice HR & Rekrutmen untuk **Recruitment ERP**, dibangun menggunakan Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui (`react-aria-components`), Hugeicons, dan TanStack React Query dengan arsitektur BFF (Backend-for-Frontend) proxy berbasis `httpOnly` cookie.

## Tech Stack

- **Framework:** Next.js `16.5.1` (App Router, Turbopack, Cache Components)
- **Language:** TypeScript `^5`, React `19.3.1`
- **Styling & UI:** Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), shadcn/ui (`aria-maia` / `react-aria-components`), font `Figtree`, dark theme palette (`#222831`, `#393E46`, `#948979`, `#DFD0B8`)
- **Icons:** Hugeicons (`@hugeicons/react` & `@hugeicons/core-free-icons`)
- **Notifications:** Sonner (`sonner`)
- **Data Fetching & State:** TanStack React Query `^5.108.7`, Axios `^1.22.0`
- **API Types:** `openapi-typescript` `^7.13.0` (auto-generated ke `src/lib/api/schema.d.ts`)
- **Runtime & Package Manager:** Bun `1.4.5`
- **Linter & Formatter:** ESLint `^10` (`eslint-config-next/core-web-vitals` & `eslint-config-next/typescript`), Prettier `3.10.3`

---

## Fitur & Modul Saat Ini

- **Autentikasi & RBAC**
  - Halaman `/login` dengan penyimpanan JWT pada `httpOnly` cookie (`erp_access_token`) melalui route handler BFF (`/api/auth/login` dan `/api/auth/logout`).
  - Proteksi halaman admin di `src/app/(admin)/layout.tsx` dan kontrol hak akses UI via `PermissionGuard` & `usePermission`.
- **BFF API Proxy**
  - `/api/proxy/[...path]` meneruskan request dari client ke backend API serta menyisipkan header `Authorization: Bearer <token>` dari cookie.
- **Dashboard** (`/dashboard`)
- **Recruitment — Job Postings**
  - Daftar lowongan (`/recruitment/job-postings`) dengan filter pencarian, departemen, mode kerja (`ONSITE`, `HYBRID`, `REMOTE`), dan status.
  - Buat (`/recruitment/job-postings/new`) & edit (`/recruitment/job-postings/[id]`) lowongan lengkap dengan kualifikasi skill (`Wajib` / `Nilai Plus`), rentang & visibilitas gaji, serta transisi status (`DRAFT`, `PUBLISHED`, `CLOSED`, `ARCHIVED`).
- **Master Data**
  - **Departments** (`/master-data/departments`)
  - **Job Locations** (`/master-data/job-locations`) — mendukung pemilihan Provinsi & Kota/Kabupaten Indonesia melalui modul `regions`
  - **Job Levels** (`/master-data/job-levels`)
  - **Employment Types** (`/master-data/employment-types`)
  - **Skills** (`/master-data/skills`)
- **Feedback Toast**
  - Notifikasi aksi CRUD dan autentikasi menggunakan `sonner` pada mutation hooks.

> **Catatan:** Tautan portal karier publik (`/jobs`) sudah tercantum pada sidebar sebagai modul lanjutan dan belum diimplementasikan di `src/app/`.

---

## Prasyarat

- [Bun](https://bun.sh/) `1.4.5` atau versi kompatibel
- Backend API Recruitment ERP berjalan (default: `http://localhost:8080`)

---

## Menjalankan Secara Lokal

1. **Install dependencies**

   ```bash
   bun install
   ```

2. **Konfigurasi Environment Variables**

   Buat file `.env.local` di root project (file `.env*` diabaikan oleh Git):

   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
   BACKEND_URL=http://localhost:8080
   ```

   - `NEXT_PUBLIC_API_BASE_URL` digunakan oleh `/api/auth/login` (fallback: `http://localhost:8080`).
   - `BACKEND_URL` digunakan oleh `/api/proxy/[...path]` (fallback: `http://localhost:8080`).

3. **Jalankan development server**

   ```bash
   bun run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000).

---

## Daftar Script

| Script         | Perintah               | Keterangan                                                                         |
| -------------- | ---------------------- | ---------------------------------------------------------------------------------- |
| `dev`          | `bun run dev`          | Menjalankan Next.js development server                                             |
| `build`        | `bun run build`        | Membuat production build                                                           |
| `start`        | `bun run start`        | Menjalankan production server                                                      |
| `lint`         | `bun run lint`         | Menjalankan ESLint                                                                 |
| `typecheck`    | `bun run typecheck`    | Menjalankan `next typegen && tsc --noEmit`                                         |
| `format`       | `bun run format`       | Memformat seluruh kode dengan Prettier                                             |
| `format:check` | `bun run format:check` | Mengecek kesesuaian format Prettier                                                |
| `build:types`  | `bun run build:types`  | Generate definisi tipe rute Next.js (`next typegen`)                               |
| `gen:api`      | `bun run gen:api`      | Generate ulang `src/lib/api/schema.d.ts` dari `http://localhost:8080/openapi.json` |

---

## Struktur Project

```text
.github/
└── workflows/
    └── ci.yml                      # CI GitHub Actions (Prettier, Lint, Typecheck & Build)
.prettierrc                         # Konfigurasi Prettier
.prettierignore                     # File/folder yang dikecualikan dari Prettier
components.json                     # Konfigurasi shadcn/ui (aria-maia + hugeicons)
src/
├── app/                            # Next.js App Router (routing & BFF route handlers)
│   ├── (auth)/login/               # Halaman login
│   ├── (admin)/                    # Halaman backoffice terproteksi layout admin
│   │   ├── dashboard/
│   │   ├── master-data/            # departments, job-locations, job-levels, employment-types, skills
│   │   └── recruitment/            # job-postings, job-postings/new, job-postings/[id]
│   └── api/
│       ├── auth/                   # login & logout cookie handlers
│       └── proxy/[...path]/        # Proxy BFF ke backend API
├── components/                     # Komponen UI reusable & layout lintas fitur
│   ├── layout/                     # AdminShell (shadcn Sidebar + Hugeicons)
│   ├── providers/                  # QueryProvider
│   └── ui/                         # Komponen shadcn/ui + DataTable, DataPagination, Modal, ConfirmDeleteModal, ErrorBanner, PageHeader, StatusBadge
├── features/                       # Modul bisnis berbasis fitur (api/, hooks/, components/)
│   ├── auth/
│   ├── master-data/                # departments, employment-types, job-levels, job-locations, regions, skills
│   └── recruitment/                # job-postings
├── hooks/                          # Shared React hooks (use-mobile.ts)
└── lib/                            # Konfigurasi HTTP client, OpenAPI schema, auth cookie, & utils umum
    ├── api/                        # axios.ts, schema.d.ts
    ├── auth/                       # cookie.ts
    ├── hooks/                      # use-debounce.ts
    ├── utils.ts                    # cn helper (shadcn)
    └── utils/                      # cn.ts, format.ts
```

### Aturan Penulisan Kode

- **`src/app/`** dijaga tipis — `page.tsx` hanya merender komponen `*View` dari `src/features/`.
- **Struktur per fitur** di `src/features/<domain>/<modul>/` dipisahkan ke folder `api/`, `hooks/`, dan `components/`.
- **Arah dependency:** `app` → `features` → `components/ui` & `lib` (`components/ui` dan `lib` tidak boleh mengimpor dari `features` atau `app`).
- **Endpoint terproteksi** wajib menggunakan instance proxy `api` (`/api/proxy/api/v1`) dari `src/lib/api/axios.ts` agar token dari `httpOnly` cookie otomatis terpasang.
- **Jangan edit `src/lib/api/schema.d.ts` secara manual** — perbarui menggunakan `bun run gen:api`.

---

## CI & Alur Git

Workflow CI berada di `.github/workflows/ci.yml` dengan job **`Lint, Typecheck & Build`** yang menjalankan:

1. `bun install --frozen-lockfile`
2. `bun run format:check`
3. `bun run lint`
4. `bun run typecheck`
5. `bun run build`

Alur branch yang digunakan:

- Branch **`master`** adalah branch utama (dilindungi Ruleset, perubahan masuk lewat Pull Request).
- Pengembangan dilakukan di branch fitur / `dev` / `staging`, lalu buat **Pull Request** ke `master`.
- Sebelum push, verifikasi secara lokal dengan:

  ```bash
  bun run format
  bun run format:check
  bun run lint
  bun run typecheck
  bun run build
  ```
