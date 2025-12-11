# Nomikai Match - 旅行者 × ローカル飲み会マッチング PWA

A Progressive Web App (PWA) that connects travelers with locals for authentic Japanese drinking party (nomikai) experiences.

## Features

### For Travelers
- Browse local-hosted drinking events
- Create requests for drinking party experiences
- Receive offers from locals
- Real-time chat with matched locals

### For Locals
- Host drinking party events
- View and respond to traveler requests
- Send offers to travelers
- Real-time chat with matched travelers

### Core Features
- 🌐 Bilingual support (Japanese / English)
- 📱 Mobile-first PWA design
- 🔐 Secure authentication with Supabase
- 💬 Real-time messaging
- 🔔 In-app notifications

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Backend**: Supabase (PostgreSQL, Auth, Realtime)
- **State Management**: Zustand
- **i18n**: next-intl
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd nomikai-match
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Set up the database:
   - Go to your Supabase project
   - Run the SQL from `supabase/schema.sql` in the SQL Editor

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
nomikai-match/
├── messages/           # i18n translation files
│   ├── ja.json        # Japanese translations
│   └── en.json        # English translations
├── public/
│   ├── icons/         # PWA icons
│   └── manifest.json  # PWA manifest
├── src/
│   ├── app/           # Next.js App Router pages
│   │   ├── (auth)/    # Authentication pages
│   │   └── (main)/    # Main app pages
│   ├── components/
│   │   ├── layout/    # Layout components
│   │   └── ui/        # Reusable UI components
│   ├── i18n/          # i18n configuration
│   ├── lib/           # Utility libraries
│   │   └── supabase/  # Supabase client
│   ├── store/         # Zustand stores
│   └── types/         # TypeScript types
└── supabase/
    └── schema.sql     # Database schema
```

## Database Schema

The app uses the following main tables:
- `profiles` - User profiles
- `local_events` - Drinking events hosted by locals
- `traveler_requests` - Requests from travelers
- `event_join_requests` - Requests to join events
- `traveler_offers` - Offers from locals to travelers
- `matches` - Successful matches
- `chat_rooms` - Chat rooms for matched users
- `messages` - Chat messages
- `notifications` - User notifications
- `reviews` - Reviews (for future use)
- `reports` - User reports
- `blocks` - Blocked users

## User Flow

### Traveler Flow
1. Sign up and create profile (role: traveler)
2. Browse local events OR create a drinking request
3. Send join request to events OR receive offers from locals
4. Match confirmed → Start chatting
5. Meet up and enjoy!

### Local Flow
1. Sign up and create profile (role: local)
2. Create drinking events OR browse traveler requests
3. Manage join requests OR send offers to travelers
4. Match confirmed → Start chatting
5. Host the nomikai!

## Design Guidelines

- Dark theme with emerald accent colors
- Mobile-first responsive design
- Bottom tab navigation
- Card-based UI with rounded corners
- Standard Tailwind CSS utilities only (no custom classes)

## License

MIT
