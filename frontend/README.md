# TeamMind Frontend

This is the frontend for the TeamMind application, built with Next.js.

## Environment Configuration

The frontend uses environment variables for API endpoints. The `.env.local` file contains the configuration.

### Environment Variables

All API URLs should be prefixed with `NEXT_PUBLIC_` to be accessible in the browser:

- `NEXT_PUBLIC_AUTH_API_URL`: Base URL for the authentication service
- `NEXT_PUBLIC_GROUP_API_URL`: Base URL for the group management service
- `NEXT_PUBLIC_FORUM_API_URL`: Base URL for the forum service
- `NEXT_PUBLIC_RESOURCE_API_URL`: Base URL for the resource/file service
- `NEXT_PUBLIC_ASSIGNMENT_API_URL`: Base URL for the assignment service
- `NEXT_PUBLIC_SEMINAR_API_URL`: Base URL for the seminar service
- `NEXT_PUBLIC_APP_URL`: Base URL for the frontend application

## Installation

1. Install dependencies:

```bash
npm install
# or
pnpm install
```

2. Copy and configure environment:

```bash
cp .env.local .env.local.local  # Optional: for local overrides
```

## Running the Application

```bash
npm run dev
# or
pnpm dev
```

The application will be available at `http://localhost:3000` (or the port specified in `NEXT_PUBLIC_APP_URL`).

## Building for Production

```bash
npm run build
npm start
```

## API Integration

The frontend communicates with multiple backend microservices. Make sure all backend services are running and the environment variables point to the correct URLs.
