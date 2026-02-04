# TeamMind

TeamMind is a comprehensive educational platform built with modern web technologies, featuring microservices architecture for scalability and maintainability.

## Architecture

TeamMind consists of:

- **Frontend**: Next.js React application with TypeScript
- **Backend**: Multiple FastAPI microservices
- **Database**: PostgreSQL/SQLite for data persistence
- **Services**: Authentication, Groups, Forums, Resources, Assignments, Seminars

## Prerequisites

Before running TeamMind, ensure you have the following installed:

- **Python 3.8+** with pip
- **Node.js 16+** with npm or pnpm
- **Git** for version control
- **PostgreSQL** (optional, defaults to SQLite for development)

## Quick Start

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd teammine
   ```

2. **Start all services**

   ```bash
   ./tm.sh up
   ```

3. **Start the frontend**

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - API Services: http://localhost:8001-8007 (see service ports below)

## Detailed Setup

### Backend Setup

1. **Install Python dependencies**

   ```bash
   pip install -r teammind-backend/requirements.txt
   ```

2. **Configure environment** (optional)

   ```bash
   cp teammind-backend/.env teammind-backend/.env.local
   # Edit .env.local with your settings
   ```

3. **Start services**

   ```bash
   # Start all services
   ./tm.sh up

   # Or start individual services
   python service_manager.py start auth
   python service_manager.py start group
   # etc.

   # Check status
   ./tm.sh status
   ```

### Frontend Setup

1. **Install dependencies**

   ```bash
   cd frontend
   npm install
   # or
   pnpm install
   ```

2. **Configure environment** (optional)

   ```bash
   cp frontend/.env.local frontend/.env.local.local
   # Edit with your API URLs if needed
   ```

3. **Start development server**
   ```bash
   npm run dev
   # or
   pnpm dev
   ```

## Service Ports

| Service            | Port | Description                           |
| ------------------ | ---- | ------------------------------------- |
| Auth Service       | 8001 | User authentication and authorization |
| Group Service      | 8002 | Group management and membership       |
| Forum Service      | 8003 | Forum threads and discussions         |
| Resource Service   | 8004 | File uploads and resource management  |
| Assignment Service | 8006 | Assignment management and submissions |
| Seminar Service    | 8007 | Seminar scheduling and management     |

## Environment Variables

### Backend (.env)

```bash
# Service Ports
AUTH_SERVICE_PORT=8001
GROUP_SERVICE_PORT=8002
FORUM_SERVICE_PORT=8003
RESOURCE_SERVICE_PORT=8004
ASSIGNMENT_SERVICE_PORT=8006
SEMINAR_SERVICE_PORT=8007

# Database
DATABASE_URL=sqlite:///./teammind.db
# Or for PostgreSQL:
# DATABASE_URL=postgresql://user:password@localhost/teammind

# CORS
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# JWT
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### Frontend (.env.local)

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_AUTH_API_URL=http://localhost:8001
NEXT_PUBLIC_GROUP_API_URL=http://localhost:8002
NEXT_PUBLIC_FORUM_API_URL=http://localhost:8003
NEXT_PUBLIC_RESOURCE_API_URL=http://localhost:8004
NEXT_PUBLIC_ASSIGNMENT_API_URL=http://localhost:8006
NEXT_PUBLIC_SEMINAR_API_URL=http://localhost:8007
```

## Development Commands

### Service Management

```bash
# Quick commands
./tm.sh up          # Start all services
./tm.sh down        # Stop all services
./tm.sh status      # Check service status
./tm.sh restart     # Restart all services
./tm.sh attach      # Start and attach to service logs

# Individual service control
python service_manager.py start auth
python service_manager.py stop group
python service_manager.py status
```

### Frontend Development

```bash
cd frontend
npm run dev         # Start development server
npm run build       # Build for production
npm run start       # Start production server
npm run lint        # Run linter
```

### Backend Development

```bash
# Run individual services
cd teammind-backend/auth_service && python main.py
cd teammind-backend/group_service && python main.py
# etc.

# Or use service manager for development
python service_manager.py start assignment --attach
```

## Database

TeamMind uses SQLAlchemy with Alembic for database migrations.

### Database Setup

```bash
# The services will create the database automatically on first run
# For manual setup:
cd teammind-backend
alembic upgrade head  # If using migrations
```

### Database Models

- Users (authentication)
- Groups and memberships
- Assignments and submissions
- Forums and posts
- Resources and files
- Seminars and schedules

## API Documentation

Each service provides automatic API documentation at:

- Auth: http://localhost:8001/docs
- Group: http://localhost:8002/docs
- Forum: http://localhost:8003/docs
- Resource: http://localhost:8004/docs
- Assignment: http://localhost:8006/docs
- Seminar: http://localhost:8007/docs

## Troubleshooting

### Common Issues

1. **Port conflicts**: Check if ports 8001-8007 and 3000 are available
2. **Database connection**: Ensure PostgreSQL is running or use SQLite
3. **Dependencies**: Run `pip install -r requirements.txt` and `npm install`
4. **Environment variables**: Check that .env files are properly configured

### Logs

```bash
# View service logs
./tm.sh attach

# Or check individual service logs
python service_manager.py start auth --attach
```

### Reset Database

```bash
# Stop services
./tm.sh down

# Remove database file (SQLite)
rm teammind-backend/*.db

# Restart services (will recreate database)
./tm.sh up
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and ensure builds pass
5. Submit a pull request

## License

[Add your license information here]</content>
<parameter name="filePath">README.md
