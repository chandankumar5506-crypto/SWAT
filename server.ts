import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  createRun,
  getRun,
  processStudentMessage,
  revealSolution,
  TutorApiError,
} from "./server/tutorEngine.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer(): Promise<void> {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === "production";

  app.use(express.json({ limit: "32kb" }));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "LearnMate AI" });
  });

  // Start a fresh independent tutoring run
  app.post("/api/tutor/run", (_req, res) => {
    const runState = createRun();
    res.status(201).json({ runState });
  });

  // Retrieve an existing run state
  app.get("/api/tutor/run/:runId", (req, res) => {
    const { runId } = req.params;
    const runState = getRun(runId);
    if (!runState) {
      res.status(404).json({
        error: "Session not found. Starting a new run is recommended.",
      });
      return;
    }
    res.json({ runState });
  });

  // Submit a student response for the active run
  app.post("/api/tutor/message", async (req, res) => {
    const body = req.body as { runId?: unknown; message?: unknown } | undefined;
    const runId = typeof body?.runId === "string" ? body.runId.trim() : "";

    if (!runId) {
      res.status(400).json({ error: "Missing or invalid runId." });
      return;
    }

    try {
      const runState = await processStudentMessage(runId, body?.message);
      res.json({ runState });
    } catch (err) {
      if (err instanceof TutorApiError) {
        res.status(err.statusCode).json({
          error: err.message,
          errorType: err.errorType,
          isFallback: true,
        });
        return;
      }
      res.status(503).json({
        error:
          "An unexpected server error occurred while contacting the AI tutor. Your turn was not consumed.",
        errorType: "network",
        isFallback: true,
      });
    }
  });

  // Immediately reveal reference solution and conclude run
  app.post("/api/tutor/reveal", (req, res) => {
    const body = req.body as { runId?: unknown } | undefined;
    const runId = typeof body?.runId === "string" ? body.runId.trim() : "";

    if (!runId) {
      res.status(400).json({ error: "Missing or invalid runId." });
      return;
    }

    try {
      const runState = revealSolution(runId);
      res.json({ runState });
    } catch (err) {
      if (err instanceof TutorApiError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      res.status(500).json({ error: "Could not reveal solution." });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Build artifacts not found.");
      }
    });
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`LearnMate AI server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start LearnMate AI server:", err);
  process.exit(1);
});
