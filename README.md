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

## 🔧 Environment Variables

```env
# Public Firebase (Events, Twibbon)
NEXT_PUBLIC_FIREBASE_PUBLIC_API_KEY=
NEXT_PUBLIC_FIREBASE_PUBLIC_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PUBLIC_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_PUBLIC_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_PUBLIC_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_PUBLIC_APP_ID=

# Secure Firebase (Finance, Internship)
NEXT_PUBLIC_FIREBASE_SECURE_API_KEY=
NEXT_PUBLIC_FIREBASE_SECURE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_SECURE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_SECURE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_SECURE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_SECURE_APP_ID=
```

## 📝 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## 🗂️ Database Schema

### Public Database (Events, Twibbon)
```typescript
// events collection
{
  id: string;
  title: string;
  description: string;
  date: Timestamp;
  location: string;
  thumbnailUrl: string;
  isActive: boolean;
  createdBy: string;
  createdAt: Timestamp;
}

// campaigns collection
{
  slug: string;
  title: string;
  description: string;
  frameUrl: string;
  isActive: boolean;
  createdBy: string;
  createdAt: Timestamp;
}
```

### Secure Database (Finance, Internship)
```typescript
// financial_records collection
{
  id: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  proofUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdBy: string;
  approvedBy?: string;
}

// intern_logs collection
{
  studentId: string;
  studentName: string;
  date: Timestamp;
  checkIn?: Timestamp;
  checkOut?: Timestamp;
  logContent: string;
  activities: string[];
  status: 'pending' | 'approved' | 'revision';
}
```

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
