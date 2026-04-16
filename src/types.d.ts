// src/types.d.ts
interface ElectronAPI {
  pingPython: () => Promise<string>;
}

declare global {
  interface Window {
    api: ElectronAPI;
  }
}

export {};
