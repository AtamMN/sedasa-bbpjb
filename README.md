# Sedasa-BBPJB

> 🎓 **Modular Super-App** - Platform digital terintegrasi untuk pengelolaan kegiatan, administrasi, dan layanan publik BBPJB.

## 🌟 Visi: "Tut Wuri Handayani"

Platform all-in-one yang formal, edukatif, dan modern untuk mendukung transformasi digital di lingkungan pendidikan vokasi.

## ✨ Fitur Utama

### 🌐 Public Features
- **Landing Page** - Tampilan utama dengan informasi event dan quick links
- **Event Display** - Grid event aktif dengan thumbnail dan detail
- **Twibbon Generator** - Buat foto profil dengan frame kampanye resmi
- **Public Archives** - Akses dokumen dan materi publikasi

### 🔐 Admin Dashboard
- **Event Management** - CRUD untuk pengelolaan event
- **Twibbon Campaigns** - Kelola kampanye twibbon
- **Finance & Reports** - Modul keuangan dengan approval workflow (Secure Firebase)
- **Internship Module** - Logbook dan kehadiran peserta magang

## 🏗️ Arsitektur

### Multi-Firebase Architecture
```
┌─────────────────────────────────────────────────┐
│                  Sedasa-BBPJB                   │
├─────────────────────┬───────────────────────────┤
│   Public Firebase   │     Secure Firebase       │
│   (config-public)   │     (config-secure)       │
├─────────────────────┼───────────────────────────┤
│ • Events            │ • Users                   │
│ • Twibbon Campaigns │ • Financial Records       │
│ • Public Archives   │ • Intern Logs             │
└─────────────────────┴───────────────────────────┘
```

### Project Structure
```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Landing Page
│   ├── twibbon/           # Public Twibbon Pages
│   │   ├── page.tsx       # Campaign List
│   │   └── [slug]/        # Twibbon Generator
│   └── dashboard/         # Admin Dashboard
│       ├── page.tsx       # Overview
│       ├── events/        # Event Management
│       ├── twibbon/       # Campaign Management
│       ├── finance/       # Finance Module
│       └── internship/    # Internship Module
├── components/
│   ├── ui/                # Reusable UI Components
│   ├── layout/            # Header, Footer
│   ├── events/            # Event Components
│   └── dashboard/         # Dashboard Components
├── lib/
│   ├── firebase/          # Firebase Configurations
│   │   ├── config-public.ts
│   │   └── config-secure.ts
│   └── utils.ts           # Utility Functions
└── services/              # Feature Services
    ├── event-service.ts
    ├── twibbon-service.ts
    ├── finance-service.ts
    └── internship-service.ts
```

## 🎨 Design System

### Color Palette
| Color | Hex | Usage |
|-------|-----|-------|
| Primary | `#00509D` | Deep Blue - Main brand color |
| Secondary | `#FDC500` | Golden Yellow - Accent |
| Background | `#F3F4F6` | Light Gray - Clean background |
| Text | `#1F2937` | Dark Charcoal - Primary text |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Firebase Project(s)

### Installation

1. **Clone the repository**
   ```bash
   cd sedasa
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` with your Firebase credentials.

4. **Run development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📦 Tech Stack

- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Backend:** Firebase (Firestore, Storage, Auth)
- **Deployment:** Vercel


## 🚀 Deployment

Deploy to Vercel:

```bash
npm run build
vercel deploy
```

Or connect your GitHub repository to Vercel for automatic deployments.

## 📄 License

This project is proprietary software for BBPJB.

---

Built with ❤️ for BBPJB | *Tut Wuri Handayani*
