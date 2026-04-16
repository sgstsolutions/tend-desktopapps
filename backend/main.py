# backend/main.py
import uvicorn
import multiprocessing
import argparse
from api import app

if __name__ == "__main__":
    # This is critical for PyInstaller executables
    multiprocessing.freeze_support()

    parser = argparse.ArgumentParser()
    parser.add_argument("--reload", action="store_true", help="Enable auto-reload for development")
    args = parser.parse_args()

    # Run the Uvicorn server.
    uvicorn.run("api:app", host="127.0.0.1", port=8000, log_level="info", reload=args.reload)
