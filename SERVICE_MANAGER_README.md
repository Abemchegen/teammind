# TeamMind Service Manager

A convenient script to manage all TeamMind microservices without remembering ports.

## Services

| Service  | Port | Description                           |
| -------- | ---- | ------------------------------------- |
| auth     | 8001 | User authentication and authorization |
| group    | 8002 | Group management and membership       |
| forum    | 8003 | Forum threads and discussions         |
| resource | 8004 | File uploads and resource management  |

## Usage

### List all services

```bash
python service_manager.py list
```

### Check service status

```bash
python service_manager.py status
```

### Start a specific service

```bash
python service_manager.py start auth
python service_manager.py start forum
```

### Start all services

```bash
python service_manager.py start all
```

### Stop a specific service

```bash
python service_manager.py stop forum
```

### Stop all services

```bash
python service_manager.py stop all
```

### Restart services

```bash
python service_manager.py restart forum
python service_manager.py restart all
```

## Windows Users

You can also use the batch file:

```cmd
service_manager.bat list
service_manager.bat start all
service_manager.bat status
```

## Examples

```bash
# Start everything for development
python service_manager.py start all

# Check what's running
python service_manager.py status

# Stop forum service for maintenance
python service_manager.py stop forum

# Restart all services
python service_manager.py restart all
```
