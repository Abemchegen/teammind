@echo off
REM TeamMind Quick Commands
if "%1"=="up" (
    python service_manager.py start all
) else if "%1"=="down" (
    python service_manager.py stop all
) else if "%1"=="status" (
    python service_manager.py status --quick
) else if "%1"=="restart" (
    python service_manager.py restart all --fast
) else (
    echo Usage: tm up^|down^|status^|restart
    echo.
    echo Commands:
    echo   tm up      - Start all services
    echo   tm down    - Stop all services
    echo   tm status  - Quick status check
    echo   tm restart - Fast restart all services
)