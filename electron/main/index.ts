import { app, shell, BrowserWindow, ipcMain } from "electron";
import { join } from "path";
import { electronApp, is } from "@electron-toolkit/utils";
import { spawn, ChildProcess } from "child_process";
import kill = require("tree-kill");

let pythonProcess: ChildProcess | null = null;

function getPythonPath(): { command: string; args: string[] } {
  const isWindows = process.platform === "win32";
  const exeName = isWindows ? "main.exe" : "main";
  const prodExePath = join(process.resourcesPath, "backend", exeName);
  return { command: prodExePath, args: [] };
}

function startPythonBackend(): void {
  const { command, args } = getPythonPath();
  console.log(
    `Starting Python backend with command: ${command} ${args.join(" ")}`
  );

  pythonProcess = spawn(command, args, {
    stdio: "pipe", // Use 'pipe' to capture stdout/stderr
    env: { ...process.env },
  });

  pythonProcess.stdout?.on("data", (data: Buffer) => {
    console.log(`Python stdout: ${data.toString()}`);
  });

  pythonProcess.stderr?.on("data", (data: Buffer) => {
    console.error(`Python stderr: ${data.toString()}`);
  });

  pythonProcess.on("close", (code) => {
    console.log(`Python process exited with code ${code}`);
    pythonProcess = null;
  });

  pythonProcess.on("error", (err) => {
    console.error("Failed to start Python process:", err);
  });
}

function killPythonProcess(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (pythonProcess && pythonProcess.pid) {
      kill(pythonProcess.pid, "SIGTERM", (err) => {
        if (err) {
          console.error("Failed to kill Python process:", err);
          return reject(err);
        }
        console.log("Python process killed.");
        pythonProcess = null;
        resolve();
      });
    } else {
      resolve();
    }
  });
}

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      sandbox: false,
    },
  });

  mainWindow.on("ready-to-show", () => {
    mainWindow.show();
  });

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url);
    return { action: "deny" };
  });

  if (is.dev && process.env["ELECTRON_RENDERER_URL"]) {
    mainWindow.loadURL(process.env["ELECTRON_RENDERER_URL"]);
  } else {
    mainWindow.loadFile(join(__dirname, "../renderer/index.html"));
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId("com.electron");

  if (!is.dev) {
    startPythonBackend();
  }

  createWindow();

  app.on("activate", function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("will-quit", async (event) => {
  if (!is.dev) {
    event.preventDefault(); // Prevent app from quitting immediately
    try {
      await killPythonProcess();
    } catch (e) {
      console.error("Error during cleanup:", e);
    }
    process.exit(0);
  }
});

// IPC Example
ipcMain.handle("ping-python", async () => {
  try {
    const response = await fetch("http://127.0.0.1:8000/ping");
    if (!response.ok) {
      throw new Error(
        `HTTP error! Status: ${response.status} ${response.statusText}`
      );
    }
    const data = await response.json();
    return data.message;
  } catch (error) {
    console.error("--- IPC PING-PYTHON FAILED ---");
    console.error(`Error Type: ${error.name}`);
    console.error(`Error Message: ${error.message}`);
    console.error("---------------------------------");
    throw error;
  }
});
