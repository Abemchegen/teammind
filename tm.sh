#!/bin/bash
# TeamMind Quick Commands

PYTHON_CMD="python"

case "$1" in
    "up")
        $PYTHON_CMD service_manager.py start all
        ;;
    "down")
        $PYTHON_CMD service_manager.py stop all
        ;;
    "status")
        $PYTHON_CMD service_manager.py status --quick
        ;;
    "restart")
        $PYTHON_CMD service_manager.py restart all --fast
        ;;
    "attach")
        $PYTHON_CMD service_manager.py start all --attach
        ;;
    *)
        echo "Usage: ./tm.sh up|down|status|restart|attach"
        echo ""
        echo "Commands:"
        echo "  ./tm.sh up      - Start all services"
        echo "  ./tm.sh down    - Stop all services"
        echo "  ./tm.sh status  - Quick status check"
        echo "  ./tm.sh restart - Fast restart all services"
        echo "  ./tm.sh attach  - Start all services and attach to logs"
        ;;
esac