# React + Python (FastAPI) Desktop App Boilerplate

[![React Version](https://img.shields.io/badge/react-18.2.0-blue?logo=react)](https://react.dev/)
[![Python Version](https://img.shields.io/badge/python-3.8+-blue?logo=python)](https://www.python.org/)
[![Electron Version](https://img.shields.io/badge/electron-28.2.0-blue?logo=electron)](https://www.electronjs.org/)
[![Vite Version](https://img.shields.io/badge/vite-5.0.12-blue?logo=vite)](https://vitejs.dev/)
[![FastAPI Version](https://img.shields.io/badge/fastapi-0.115-blue?logo=fastapi)](https://fastapi.tiangolo.com/)
[![MUI Version](https://img.shields.io/badge/mui-5.15-blue?logo=mui)](https://mui.com/)

A robust, production-ready boilerplate for building cross-platform desktop applications using a **React** frontend and a **Python (FastAPI)** backend. This architecture provides a seamless developer experience and bundles the entire application into a single, distributable installer.

---

## Table of Contents

- [Architectural Blueprint](#architectural-blueprint)
  - [The "Electron Shell + Local Server" Pattern](#the-electron-shell--local-server-pattern)
  - [Process Model](#process-model)
- [Key Technologies](#key-technologies)
- [Directory Structure](#directory-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
- [Development Workflow](#development-workflow)
- [Building for Production](#building-for-production)
  - [The Build Pipeline](#the-build-pipeline)
  - [Cross-Compilation Note](#cross-compilation-note)
- [How It Works: The Guts](#how-it-works-the-guts)
  - [Backend Encapsulation](#backend-encapsulation)
  - [Frontend-to-Backend Communication](#frontend-to-backend-communication)
  - [Backend Process Lifecycle](#backend-process-lifecycle)

---

## Architectural Blueprint

This boilerplate solves the challenge of merging two distinct technology ecosystems—Node.js/Electron and Python—into a cohesive, single application.

### The "Electron Shell + Local Server" Pattern

The core of this architecture is a decoupled, hybrid model that leverages the strengths of each technology stack without compromise.

1.  **The Electron Shell (Frontend)**: An Electron container that renders a modern **React** single-page application (SPA). It is responsible for all native OS interactions (windows, menus, dialogs). The UI is built and optimized by **Vite**, providing a fast and fluid user experience.

2.  **The Python Backend**: A high-performance **FastAPI** web server, powered by Uvicorn. The entire Python application is compiled into a **standalone, single-file executable** using **PyInstaller**. This executable is bundled inside the final Electron app and runs as a silent background process.

Communication between the React frontend and the FastAPI backend is conducted via local HTTP requests. This clear separation of concerns is a cornerstone of building scalable and maintainable software.

### Process Model

-   **Main Process (`electron/main/index.ts`)**: The application's central nervous system. In **production**, it's responsible for spawning and terminating the Python backend executable. In **development**, it focuses only on managing the app windows.
-   **Renderer Process (`src/renderer/`)**: The user interface, running our React application. It is sandboxed and has no direct Node.js API access for security.
-   **Preload Script (`electron/preload/index.ts`)**: The secure bridge between the renderer and main processes. It uses Electron's `contextBridge` to selectively expose functions, such as the `pingPython` example, allowing the UI to safely trigger main process actions.

## Key Technologies

-   **Frontend**: React, TypeScript, Vite, Material UI (MUI)
-   **Backend**: Python, FastAPI, Uvicorn
-   **Desktop Shell**: Electron
-   **Bundling/Packaging**: PyInstaller (for Python), Electron Vite, Electron Builder (for the final app)
-   **Workflow**: Concurrently, npm scripts

## Directory Structure

```
.
├── backend/                  # Python/FastAPI source code
│   ├── api.py                # FastAPI app definition and routes
│   └── main.py               # Uvicorn server runner (entry point for PyInstaller)
├── build-python/             # PyInstaller temporary work files
├── dist-python/              # Compiled Python executable output
├── electron/                 # Electron-specific source code
│   ├── main/                 # Main process source
│   └── preload/              # Preload script source
├── release/                  # Final distributable installers (.dmg, .exe, etc.)
├── src/                      # Frontend source code
│   ├── renderer/             # React application source
│   │   ├── src/App.tsx       # Main React component
│   │   └── ...
│   └── types.d.ts            # Global TypeScript definitions for preload API
├── venv/                     # Python virtual environment
├── main.spec                 # PyInstaller build configuration
├── package.json              # NPM scripts and dependencies
└── ...
```

## Getting Started

### Prerequisites

-   [Node.js](https://nodejs.org/) (LTS version recommended)
-   [Python](https://www.python.org/downloads/) (3.8+ recommended)

### Installation

1.  **Clone the repository** (or use it as a GitHub template).

2.  **Set up the Python Virtual Environment**:
    ```bash
    # Create the virtual environment
    python3 -m venv venv

    # Activate it (macOS/Linux)
    source venv/bin/activate
    # Or on Windows (cmd.exe)
    .\venv\Scripts\activate
    ```

3.  **Install Python Dependencies**:
    ```bash
    # Make sure your virtual environment is active
    pip install -r backend/requirements.txt
    ```

4.  **Install Node.js Dependencies**:
    ```bash
    npm install
    ```

## Development Workflow

To start the application in development mode, run a single command:

```bash
npm run dev
```

This command uses `concurrently` to start two services in parallel:
1.  **Python Backend (`npm run dev:python`)**: Runs the FastAPI server using the virtual environment's Python interpreter, with hot-reloading enabled. Any changes to your backend files will automatically restart the server.
2.  **Electron + Frontend (`npm run dev:electron`)**: Uses `electron-vite dev` to compile the Electron main/preload scripts, launch the Vite dev server for the React UI (with HMR), and open the Electron application.

You will see color-coded log output for each process in your terminal. This unified workflow is the core developer experience of the boilerplate.

## Building for Production

To build and package the application for distribution, run:

```bash
npm run build
```

You can also build for a specific platform:

```bash
npm run build:win
npm run build:mac
npm run build:linux
```

### The Build Pipeline

The `npm run build` command orchestrates a multi-stage process:

1.  **`npm run build:python`**:
    -   Invokes `pyinstaller` using the `main.spec` configuration file.
    -   Analyzes the Python code, collects all dependencies, and compiles them into a single executable.
    -   Places the final executable inside the `dist-python/` directory.

2.  **`npm run build:frontend`**:
    -   Invokes `electron-vite build` to bundle and optimize the Main, Preload, and Renderer process code.
    -   Places the output in the `out/` directory.

3.  **`electron-builder`**:
    -   Takes the output from the previous two steps.
    -   Uses the `extraResources` configuration in `package.json` to copy the Python executable from `dist-python/` into the final application package.
    -   Creates a polished, platform-specific installer (e.g., `.dmg`, `.exe`) in the `release/` directory.

### Cross-Compilation Note

**PyInstaller is not a cross-compiler.** This means you must build the application on the target operating system.
-   To build for Windows, run the build command on a Windows machine.
-   To build for macOS, run the build command on a macOS machine.

This is a common requirement for complex build pipelines and is typically handled using separate CI/CD runners for each platform.

## How It Works: The Guts

### Backend Encapsulation

The `main.spec` file is the recipe for PyInstaller. The most critical part is the `hiddenimports` array, which explicitly tells PyInstaller to include packages that Uvicorn loads dynamically at runtime. This prevents `ModuleNotFound` errors in the packaged application.

### Frontend-to-Backend Communication

The React app communicates with the Python backend via standard `fetch` requests to `http://127.0.0.1:8000`.

For actions that require Node.js APIs (like opening a file dialog), the boilerplate includes a secure IPC example:
1.  **React (`App.tsx`)** calls `window.api.pingPython()`.
2.  **Preload (`electron/preload/index.ts`)** receives the call and uses `ipcRenderer.invoke()` to send a message to the main process.
3.  **Main (`electron/main/index.ts`)** listens for the message with `ipcMain.handle()` and executes the task (in this case, pinging the Python server itself and returning the result).

### Backend Process Lifecycle

The logic in `electron/main/index.ts` is responsible for managing the Python executable, but it behaves differently depending on the environment.

-   **In Development**: The Python server is an independent process launched and managed by the `npm run dev:python` script. The Electron app simply connects to it. This separation allows for a clean, fast, and stable hot-reloading experience for both the frontend and backend.
-   **In Production**: The Electron main process reverts to its role as the orchestrator. It locates the bundled `main` (or `main.exe`) executable within the application's resources and uses Node's `child_process.spawn` to launch it silently. Crucially, it listens for the app's `will-quit` event to gracefully terminate the Python process using `tree-kill`, preventing any "zombie" processes from being left behind.
