# TeamMind Backend

This is the backend for the TeamMind application, consisting of multiple microservices.

## Environment Configuration

The backend uses environment variables for configuration. Copy the `.env` file and adjust the values as needed.

### Environment Variables

- `AUTH_SERVICE_PORT`: Port for the authentication service (default: 8001)
- `GROUP_SERVICE_PORT`: Port for the group management service (default: 8002)
- `FORUM_SERVICE_PORT`: Port for the forum service (default: 8003)
- `RESOURCE_SERVICE_PORT`: Port for the resource/file service (default: 8004)
- `ASSIGNMENT_SERVICE_PORT`: Port for the assignment service (default: 8006)
- `SEMINAR_SERVICE_PORT`: Port for the seminar service (default: 8007)
- `CORS_ORIGINS`: Comma-separated list of allowed CORS origins

## Installation

1. Install dependencies:

```bash
pip install -r requirements.txt
```

2. Copy and configure environment:

```bash
cp .env .env.local  # Optional: for local overrides
```

## Running Services

You can run services individually or use the service manager:

### Individual Services

```bash
cd auth_service && python main.py
cd group_service && python main.py
# etc.
```

### Using Service Manager

```bash
python ../service_manager.py start all
```

## Services

- **Auth Service** (port 8001): User authentication and authorization
- **Group Service** (port 8002): Group management and membership
- **Forum Service** (port 8003): Discussion forums and threads
- **Resource Service** (port 8004): File uploads and resource management
- **Assignment Service** (port 8006): Assignment management
- **Seminar Service** (port 8007): Seminar scheduling and management
