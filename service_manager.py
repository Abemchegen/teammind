#!/usr/bin/env python3
"""
TeamMind Service Manager
A helper script to start/stop/manage all TeamMind microservices
"""

import subprocess
import sys
import os
import signal
import time
from pathlib import Path
import argparse
import threading

# Service configuration
SERVICES = {
    'auth': {
        'name': 'Auth Service',
        'path': 'auth_service',
        'port': 8001,
        'description': 'User authentication and authorization'
    },
    'group': {
        'name': 'Group Service',
        'path': 'group_service',
        'port': 8002,
        'description': 'Group management and membership'
    },
    'forum': {
        'name': 'Forum Service',
        'path': 'forum_service',
        'port': 8003,
        'description': 'Forum threads and discussions'
    },
    'resource': {
        'name': 'Resource Service',
        'path': 'resource_service',
        'port': 8004,
        'description': 'File uploads and resource management'
    },
    'assignment': {
        'name': 'Assignment Service',
        'path': 'assignment_service',
        'port': 8006,
        'description': 'Assignment management and submissions'
    },
    'seminar': {
        'name': 'Seminar Service',
        'path': 'seminar_service',
        'port': 8007,
        'description': 'Seminar management and scheduling'
    }
}

class ServiceManager:
    def __init__(self):
        self.backend_dir = Path(__file__).parent / 'teammind-backend'
        self.processes = {}

    def list_services(self):
        """List all available services"""
        print("🏗️  TeamMind Services:")
        print("=" * 50)
        for key, service in SERVICES.items():
            status = "🟢 Running" if self.is_running(service['port']) else "🔴 Stopped"
            print(status)
       

    def is_running(self, port):
        """Check if a service is running on the given port"""
        try:
            import socket
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(2)  # Increased timeout
            result = sock.connect_ex(('127.0.0.1', port))
            sock.close()
            return result == 0
        except:
            return False

    def start_service(self, service_key, force: bool = False):
        """Start a specific service"""
        if service_key not in SERVICES:
            print(f"❌ Service '{service_key}' not found. Use 'list' to see available services.")
            return False

        service = SERVICES[service_key]
        service_dir = self.backend_dir / service['path']

        if not service_dir.exists():
            print(f"❌ Service directory not found: {service_dir}")
            return False

        if self.is_running(service['port']):
            if force:
                print(f"⚠️  {service['name']} is already running on port {service['port']}, stopping because --force was specified")
                self.stop_service(service_key)
            else:
                print(f"⚠️  {service['name']} is already running on port {service['port']}")
                return True

        print(f"🚀 Starting {service['name']} on port {service['port']}...")

        try:
            # Start the service and capture stdout/stderr so we can interleave logs
            # from all services into this terminal. Each line will be prefixed by
            # the service key for clarity.
            # Enable access logs and set log level to info so incoming HTTP
            # requests and responses are logged to stdout/stderr and will appear
            # interleaved in the main terminal.
            process = subprocess.Popen(
                [
                    'uvicorn',
                    'main:app',
                    '--host', '127.0.0.1',
                    '--port', str(service['port']),
                    '--access-log',
                    '--log-level', 'info'
                ],
                cwd=service_dir,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1,
            )

            # Start a background thread to stream output lines to the main terminal
            def _stream_output(proc, key, display_name):
                try:
                    for ln in proc.stdout:
                        if ln is None:
                            continue
                        # Prefix each log line with the service key for identification
                        print(f"[{key}] {ln.rstrip()}")
                except Exception:
                    pass

            t = threading.Thread(target=_stream_output, args=(process, service_key, service['name']), daemon=True)
            t.start()

            # Wait a bit for the service to start with retry logic
            max_retries = 3
            for attempt in range(max_retries):
                time.sleep(2)  # Wait 2 seconds between checks
                if self.is_running(service['port']):
                    # store process and its streamer thread
                    self.processes[service_key] = process
                    print(f"✅ {service['name']} started successfully on port {service['port']}")
                    return True
                print(f"⏳ Waiting for {service['name']} to respond on port {service['port']} (attempt {attempt + 1}/{max_retries})")

            # Final check after all retries
            if self.is_running(service['port']):
                # store process and its streamer thread
                self.processes[service_key] = process
                print(f"✅ {service['name']} started successfully on port {service['port']}")
                return True
            else:
                print(f"⚠️  {service['name']} process started but port {service['port']} not responding")
                # Check if process is still alive
                if process and process.poll() is None:
                    print(f"📊 Process is still running (PID: {process.pid})")
                else:
                    print(f"❌ Process has exited")
                try:
                    # Attempt to terminate the process if still alive
                    if process and process.poll() is None:
                        process.terminate()
                        time.sleep(1)
                        if process.poll() is None:
                            process.kill()
                except Exception:
                    pass
                return False

        except Exception as e:
            print(f"❌ Error starting {service['name']}: {e}")
            return False

    def stop_service(self, service_key):
        """Stop a specific service"""
        if service_key not in SERVICES:
            print(f"❌ Service '{service_key}' not found.")
            return False

        service = SERVICES[service_key]

        if not self.is_running(service['port']):
            print(f"⚠️  {service['name']} is not running")
            return True

        print(f"🛑 Stopping {service['name']}...")

        try:
            # Find and kill the process on the specific port
            if os.name == 'nt':  # Windows
                # Use netstat and taskkill
                result = subprocess.run(
                    ['netstat', '-ano'],
                    capture_output=True,
                    text=True
                )
                for line in result.stdout.split('\n'):
                    if f':{service["port"]}' in line and 'LISTENING' in line:
                        parts = line.split()
                        if len(parts) >= 5:
                            pid = parts[-1]
                            subprocess.run(['taskkill', '/F', '/PID', pid])
                            break
            else:  # Unix-like
                result = subprocess.run(
                    ['lsof', '-ti', f':{service["port"]}'],
                    capture_output=True,
                    text=True
                )
                if result.returncode == 0:
                    pids = result.stdout.strip().split('\n')
                    for pid in pids:
                        if pid:
                            subprocess.run(['kill', '-9', pid])

            # Wait a bit
            time.sleep(1)

            if not self.is_running(service['port']):
                print(f"✅ {service['name']} stopped successfully")
                return True
            else:
                print(f"❌ Failed to stop {service['name']}")
                return False

        except Exception as e:
            print(f"❌ Error stopping {service['name']}: {e}")
            return False

    def start_all(self, parallel=True):
        """Start all services"""
        print("🚀 Starting all TeamMind services...")
        success_count = 0

        if parallel:
            # Start services in parallel for faster startup
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=2) as executor:  # Reduced workers
                # Submit all start tasks
                future_to_service = {
                    executor.submit(self.start_service, service_key): service_key 
                    for service_key in SERVICES
                }
                
                # Wait for all to complete
                for future in concurrent.futures.as_completed(future_to_service):
                    service_key = future_to_service[future]
                    try:
                        if future.result():
                            success_count += 1
                    except Exception as e:
                        print(f"❌ Error starting {service_key}: {e}")
        else:
            # Sequential startup (fallback)
            for service_key in SERVICES:
                if self.start_service(service_key):
                    success_count += 1
                time.sleep(0.5)  # Brief pause between starts

        print(f"\n✅ Started {success_count}/{len(SERVICES)} services")
        return success_count == len(SERVICES)

    def stop_all(self):
        """Stop all services"""
        print("🛑 Stopping all TeamMind services...")
        success_count = 0

        for service_key in SERVICES:
            if self.stop_service(service_key):
                success_count += 1

        print(f"\n✅ Stopped {success_count}/{len(SERVICES)} services")
        return success_count == len(SERVICES)

    def status(self, quick=False):
        """Show status of all services"""
        if quick:
            # Quick check without detailed formatting
            running = [key for key, service in SERVICES.items() if self.is_running(service['port'])]
            print(f"🟢 Running: {', '.join(running)}")
            stopped = [key for key, service in SERVICES.items() if not self.is_running(service['port'])]
            if stopped:
                print(f"🔴 Stopped: {', '.join(stopped)}")
            return
        
        print("📊 TeamMind Services Status:")
        print("=" * 50)

        running_count = 0
        for service_key, service in SERVICES.items():
            is_running = self.is_running(service['port'])
            status = "🟢 Running" if is_running else "🔴 Stopped"
            port_status = f" (port {service['port']})" if is_running else ""
            print(f"{status} {service['name']}{port_status}")
            if is_running:
                running_count += 1

        print(f"\n📈 {running_count}/{len(SERVICES)} services running")

def main():
    parser = argparse.ArgumentParser(description='TeamMind Service Manager')
    parser.add_argument('action', choices=['list', 'start', 'stop', 'status', 'restart'],
                       help='Action to perform')
    parser.add_argument('service', nargs='?', choices=list(SERVICES.keys()) + ['all'],
                       help='Service name (or "all" for all services)')
    parser.add_argument('--force', '-f', action='store_true', help='Force restart running services when starting')
    parser.add_argument('--attach', '-a', action='store_true', help='Keep manager running and stream logs until interrupted')
    parser.add_argument('--quick', '-q', action='store_true', help='Quick status check without detailed formatting')
    parser.add_argument('--fast', action='store_true', help='Fast restart with reduced wait times')
    parser.add_argument('--sequential', '-s', action='store_true', help='Start services sequentially instead of parallel')

    args = parser.parse_args()

    manager = ServiceManager()

    if args.action == 'list':
        manager.list_services()

    elif args.action == 'status':
        manager.status(quick=args.quick)

    elif args.action == 'start':
        if args.service == 'all':
            # When attaching we need to ensure services are started by the manager
            # so we can capture their logs. Treat --attach as implicit --force.
            if args.force or args.attach:
                # stop first so we can start fresh and capture logs
                manager.stop_all()
            manager.start_all(parallel=not args.sequential)
            if args.attach:
                try:
                    print('\n📌 Attached to service logs. Press Ctrl+C to stop.')
                    # Keep running while any managed process is alive
                    while any(k for k, p in manager.processes.items() if p and p.poll() is None):
                        time.sleep(0.5)
                except KeyboardInterrupt:
                    print('\n🛑 Detected interrupt, stopping services...')
                    manager.stop_all()
        elif args.service:
            # If attaching, ensure we start the service under manager control
            if args.attach and not args.force:
                # stop the service first so manager can start it and stream logs
                manager.stop_service(args.service)

            manager.start_service(args.service, force=args.force)

            if args.attach:
                # Attach to single service process if started by manager
                proc = manager.processes.get(args.service)
                if proc:
                    try:
                        print(f"\n📌 Attached to {args.service} logs. Press Ctrl+C to stop.")
                        proc.wait()
                    except KeyboardInterrupt:
                        print('\n🛑 Detected interrupt, stopping service...')
                        manager.stop_service(args.service)
        else:
            print("❌ Please specify a service name or 'all'")

    elif args.action == 'stop':
        if args.service == 'all':
            manager.stop_all()
        elif args.service:
            manager.stop_service(args.service)
        else:
            print("❌ Please specify a service name or 'all'")

    elif args.action == 'restart':
        if args.service == 'all':
            if args.fast:
                # Fast restart: stop all, then start all in parallel
                manager.stop_all()
                time.sleep(1)  # Brief pause
                manager.start_all()
            else:
                manager.stop_all()
                time.sleep(2)
                manager.start_all()
        elif args.service:
            manager.stop_service(args.service)
            time.sleep(1 if args.fast else 2)
            manager.start_service(args.service)
        else:
            print("❌ Please specify a service name or 'all'")

if __name__ == '__main__':
    main()