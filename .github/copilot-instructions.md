# Sedasa-BBPJB Copilot Instructions

## Project Overview
This is a Next.js 14+ modular super-app for BBPJB with multi-Firebase architecture.

## Tech Stack
- Next.js 14+ with App Router
- TypeScript
- Tailwind CSS v4
- Firebase (Firestore, Storage, Auth)

## Design System
- Primary: #00509D (Deep Blue)
- Secondary: #FDC500 (Golden Yellow)
- Background: #F3F4F6 (Light Gray)
- Text: #1F2937 (Dark Charcoal)
- Theme: "Tut Wuri Handayani" (Formal, Educational, Modern)

## Architecture Guidelines

### Firebase Configuration
- Use `config-public.ts` for public features (Events, Twibbon)
- Use `config-secure.ts` for sensitive features (Finance, Internship)
- Never use a single global `db` import

### Service Layer Pattern
- All Firebase operations should go through service files in `/services`
- Each service imports from its appropriate Firebase config
- Example: `event-service.ts` imports from `config-public`

### Component Organization
- UI components in `/components/ui` (Button, Card, Input, etc.)
- Feature components in their own folders (e.g., `/components/events`)
- Layout components in `/components/layout`

## Routes Structure
- `/` - Public landing page
- `/events` - Public events list
- `/twibbon` - Public twibbon campaigns
- `/twibbon/[slug]` - Twibbon generator
- `/dashboard` - Admin overview
- `/dashboard/events` - Event management
- `/dashboard/twibbon` - Campaign management
- `/dashboard/finance` - Finance module (secure)
- `/dashboard/internship` - Internship module (secure)

## Code Style
- Use TypeScript interfaces for all data types
- Export types from service files
- Use `cn()` utility for conditional classNames
- Follow Indonesian language for UI text/labels
