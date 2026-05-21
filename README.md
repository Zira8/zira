# Zira - Premium MLM Membership Platform

A complete production-ready MLM membership platform built with Next.js 15, Express.js, Prisma ORM, and PostgreSQL.

## Features

- **User Authentication**: Register, Login, JWT, bcrypt, email/phone verification
- **8x8 Matrix Engine**: BFS auto-placement with spillover handling
- **Commission System**: Direct 13%, Tier 1 3%, Tier 2 8%
- **Wallet & Withdrawal**: Pending/Approved/Paid/Withdrawn statuses
- **Payments**: ToyyibPay, Billplz, Stripe, FPX, Manual transfer
- **QR Dealer Profiles**: Public profiles with QR codes
- **Poster & PDF Generator**: Automated referral materials
- **Admin Panel**: Full dashboard with user/payment/commission management
- **Legal Compliance**: Terms, Privacy, Disclaimer, Risk Disclosure

## Tech Stack

**Frontend**: Next.js 15, TypeScript, Tailwind CSS, ShadCN UI, Framer Motion, React Query, Zustand
**Backend**: Node.js, Express.js, TypeScript, Prisma ORM
**Database**: PostgreSQL
**Security**: bcrypt, JWT, Helmet, CORS, Rate Limiting, CSRF

## Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL database

### Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment:
```bash
cp packages/backend/.env.example packages/backend/.env
# Edit .env with your database URL and secrets
```

3. Initialize database:
```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

4. Run development servers:
```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend
npm run dev:frontend
```

### Default Admin Credentials
- Email: `admin@zira.com`
- Password: `Admin123!`

## Project Structure

```
packages/
  backend/
    prisma/           # Database schema & seed
    src/
      config/         # Database, environment
      middleware/     # Auth, rate limiting, validation, upload
      utils/          # JWT, bcrypt, matrix, commission
      controllers/    # Business logic controllers
      routes/         # API route definitions
      types/          # TypeScript types
  frontend/
    app/              # Next.js 15 App Router pages
    components/       # Reusable UI components
    lib/              # API client, utilities
    stores/           # Zustand state management
    types/            # Frontend type definitions
```

## License

Private - All rights reserved.
