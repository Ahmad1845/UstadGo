import express from 'express';
import path from 'path';
import { spawn, ChildProcess } from 'child_process';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import app from './backend/app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

// ── Spawn Python FastAPI Backend locally on 127.0.0.1:8000 ──────────────────

let fastApiProcess: ChildProcess | null = null;

function startFastApiBackend() {
  try {
    const scriptPath = path.join(__dirname, 'backend', 'main.py');
    fastApiProcess = spawn('python3', [scriptPath], {
      stdio: 'inherit',
      env: { ...process.env, FASTAPI_PORT: '8000' },
    });
    fastApiProcess.on('error', () => {
      // Fallback handled seamlessly by Express
    });
  } catch {
    // Fallback handled seamlessly by Express
  }
}

startFastApiBackend();

process.on('exit', () => {
  if (fastApiProcess) fastApiProcess.kill();
});

// ── Start Server with Vite Middleware ───────────────────────────────────────

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UstadGo Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
