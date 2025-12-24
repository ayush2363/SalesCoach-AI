# SalesCoach AI

AI-powered sales coaching platform that analyzes call transcripts to provide scoring, objection detection, and actionable coaching feedback.

## Features

- **AI Call Analysis** - Automatic transcript analysis using Google Gemini or OpenAI
- **Call Scoring** - 6 weighted scoring categories (Discovery, Talk Ratio, Objection Handling, Next Steps, Rapport, Technical Accuracy)
- **Objection Detection** - Identifies and categorizes objections with handling assessment
- **Coaching Feedback** - AI-generated strengths, improvements, and action items
- **Team Management** - Multi-tenant organizations with role-based access (Owner, Admin, Member)
- **Team Analytics** - View team performance, top performers, and aggregated metrics
- **Dashboard** - Real-time metrics with score trends and recent calls

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **AI**: Google Gemini / OpenAI GPT-4
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **Charts**: Recharts

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase account ([supabase.com](https://supabase.com))
- Google AI API key or OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd AI-sales-manager
```

2. Install dependencies:
```bash
npm install
```

3. Copy the environment example file:
```bash
cp .env.local.example .env.local
```

4. Configure your environment variables in `.env.local`:
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# AI Provider (at least one required)
GEMINI_API_KEY=your_gemini_api_key
# OR
OPENAI_API_KEY=your_openai_api_key
```

5. Run database migrations:
```bash
# In Supabase SQL Editor, run migrations in order:
# 1. supabase/migrations/001_create_profiles.sql
# 2. supabase/migrations/002_create_calls.sql
# 3. supabase/migrations/003_add_transcript_text.sql
# 4. supabase/migrations/004_add_organizations.sql
```

6. Start the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── (auth)/              # Login, Signup pages
│   ├── (dashboard)/         # Protected dashboard pages
│   │   ├── dashboard/       # Main dashboard, calls, team
│   │   └── settings/        # Organization settings
│   ├── (marketing)/         # Landing page
│   ├── api/                 # API routes
│   └── invite/[token]/      # Invitation acceptance
├── components/
│   ├── calls/               # Call analysis components
│   ├── dashboard/           # Dashboard components
│   ├── landing/             # Marketing page sections
│   ├── organization/        # Team management
│   └── ui/                  # Base UI components
├── lib/
│   ├── ai/                  # AI analysis engine
│   ├── organization/        # Team utilities
│   └── supabase/            # Database client
└── types/                   # TypeScript definitions
```

## Database Schema

| Table | Description |
|-------|-------------|
| `profiles` | User profiles extending auth.users |
| `calls` | Sales call records with analysis data |
| `organizations` | Team/company entities |
| `organization_members` | Team membership with roles |
| `organization_invitations` | Pending team invites |

## API Routes

| Endpoint | Description |
|----------|-------------|
| `GET/POST /api/calls` | List and create calls |
| `GET/DELETE /api/calls/[id]` | Get or delete a call |
| `POST /api/calls/[id]/analyze` | Trigger AI analysis |
| `GET/POST /api/organizations` | List and create organizations |
| `GET/PATCH/DELETE /api/organizations/[id]` | Manage organization |
| `GET/POST /api/organizations/[id]/members` | Manage members |
| `GET/POST /api/organizations/[id]/invitations` | Manage invitations |
| `POST /api/organizations/invite/accept` | Accept invitation |

## Role-Based Access

| Action | Owner | Admin | Member |
|--------|-------|-------|--------|
| View organization | ✓ | ✓ | ✓ |
| Update organization | ✓ | ✓ | ✗ |
| Delete organization | ✓ | ✗ | ✗ |
| Invite members | ✓ | ✓ | ✗ |
| View team calls | ✓ | ✓ | ✗ |
| View own calls | ✓ | ✓ | ✓ |

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## License

MIT
