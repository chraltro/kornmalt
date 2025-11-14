# Kornmalt - Norwegian Municipal Climate Data Platform (MVP)

A multi-tenant SaaS platform for Norwegian municipalities to track climate data and generate sustainability reports.

## Features

- **Multi-tenant Architecture**: Isolated data for each municipality with row-level security
- **Buildings Management**: Track energy usage and emissions from municipal buildings
- **Vehicle Fleet Tracking**: Monitor fuel consumption and emissions from municipal vehicles
- **Waste Management**: Calculate emissions from waste disposal methods
- **Automated Emissions Calculations**: Using Norwegian emission factors
- **Dashboard & Reports**: Visualize data and export CSV reports
- **Role-based Access Control**: Super Admin, Municipality Admin, Staff, and Read-Only roles

## Tech Stack

- **Framework**: Next.js 14 (App Router, Server Components, Server Actions)
- **Language**: TypeScript (strict mode)
- **Database**: Supabase (PostgreSQL + Auth + Row Level Security)
- **UI**: Tailwind CSS + shadcn/ui components
- **Charts**: Recharts (ready for visualization)
- **Deployment**: Vercel-ready

## Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier works)
- Git

## Quick Start

### 1. Clone and Install

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **Project Settings** → **API**
3. Copy your project URL and anon key

### 3. Configure Environment Variables

Edit `.env.local` and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Deploy Database Schema

In Supabase dashboard:

1. Go to **SQL Editor**
2. Create a new query
3. Copy the contents of `supabase-schema.sql`
4. Run the query

This creates:
- All tables (tenants, user_profiles, buildings, vehicles, waste)
- Row Level Security policies
- Indexes and triggers

### 5. Add Demo Data (Optional)

To add demo data for testing:

1. First, create test users via Supabase Auth:
   - Go to **Authentication** → **Users** → **Add user**
   - Create users with emails like:
     - `super@kornmalt.no` (for Super Admin)
     - `oslo@kornmalt.no` (for Oslo Admin)

2. Copy their UUIDs from the auth users table
3. Update `seed-data.sql` with actual UUIDs
4. Run `seed-data.sql` in Supabase SQL Editor

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Initial Setup Guide

### Creating Your First Municipality

1. Create a user via Signup page: `http://localhost:3000/signup`
2. In Supabase dashboard, go to **Table Editor** → **tenants**
3. Insert a new tenant:
   ```sql
   INSERT INTO tenants (name, slug, population, baseline_year)
   VALUES ('Your Municipality', 'your-slug', 50000, 2015);
   ```
4. Update your user profile with the tenant_id and role

### Creating a Super Admin

```sql
UPDATE user_profiles
SET role = 'super_admin', tenant_id = NULL
WHERE id = 'your-user-id';
```

## Emission Factors (Norwegian Standards)

**Energy:**
- Electricity: 0.008 kg CO₂/kWh
- Oil: 2.7 kg CO₂/liter
- District heating: 0.05 kg CO₂/kWh
- Gas: 2.3 kg CO₂/m³

**Transport:**
- Diesel: 2.7 kg CO₂/liter
- Petrol: 2.3 kg CO₂/liter
- Electric: 0.008 kg CO₂/kWh

**Waste:**
- Landfill: 500 kg CO₂/ton
- Incineration: 50 kg CO₂/ton
- Recycling: -100 kg CO₂/ton

## Deployment to Vercel

1. Push code to GitHub
2. Import project to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

## Project Structure

```
kornmalt/
├── app/
│   ├── (auth)/           # Login/signup
│   └── dashboard/        # Main app
├── components/
│   ├── ui/              # shadcn/ui components
│   └── dashboard/       # Dashboard components
├── lib/
│   ├── supabase/        # Supabase clients
│   ├── actions/         # Server actions
│   └── calculations.ts  # Emissions calculations
└── types/
    └── database.ts      # TypeScript types
```

## License

Proprietary - All rights reserved
