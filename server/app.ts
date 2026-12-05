import express, { type NextFunction, type Request, type Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  applySecurityHeaders,
  createCorsMiddleware,
  createRateLimiter,
  isValidUuid,
} from "./security.ts";
import {
  createRun,
  getRun,
  processStudentMessage,
  revealSolution,
  TutorApiError,
  type AiEvaluator,
} from "./tutorEngine.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

export interface AppOptions {
  serveFrontend?: boolean;
  isProd?: boolean;
  evaluator?: AiEvaluator;
  apiRateLimit?: number;
  aiMessageRateLimit?: number;
}

export async function createApp(options: AppOptions = {}) {
  const isProd = options.isProd ?? process.env.NODE_ENV === "production";
  const serveFrontend = options.serveFrontend ?? true;

  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(applySecurityHeaders(isProd));
  app.use("/api", createCorsMiddleware());
  app.use(express.json({ limit: "16kb" }));

  // Malformed JSON error handler (prevents HTML/stack trace leakage)
  app.use(
    (
      err: unknown,
      _req: Request,
      res: Response,
      next: NextFunction
    ): void => {
      if (
        err &&
        typeof err === "object" &&
        "type" in err &&
        (err as { type?: string }).type === "entity.parse.failed"
      ) {
        res.status(400).json({
          error: "Malformed JSON request body.",
          errorType: "invalid_request",
        });
        return;
      }
      if (
        err &&
        typeof err === "object" &&
        "type" in err &&
        (err as { type?: string }).type === "entity.too.large"
      ) {
        res.status(413).json({
          error: "Request body exceeds maximum allowed size.",
          errorType: "payload_too_large",
        });
        return;
      }
      next(err);
    }
  );

  const generalApiLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: options.apiRateLimit ?? 90,
    message: "Too many requests. Please wait a moment before continuing.",
  });

  const aiMessageLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: options.aiMessageRateLimit ?? 25,
    message:
      "Rate limit reached for AI evaluations. Your turn was not consumed — please wait a moment and retry.",
  });

  app.use("/api", generalApiLimiter);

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
    if (!isValidUuid(runId)) {
      res.status(400).json({
        error: "Invalid session identifier.",
        errorType: "invalid_request",
      });
      return;
    }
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
  app.post("/api/tutor/message", aiMessageLimiter, async (req, res) => {
    const body = req.body as { runId?: unknown; message?: unknown } | undefined;
    const runId = typeof body?.runId === "string" ? body.runId.trim() : "";

    if (!runId || !isValidUuid(runId)) {
      res.status(400).json({ error: "Missing or invalid runId." });
      return;
    }

    try {
      const runState = await processStudentMessage(runId, body?.message, {
        evaluator: options.evaluator,
      });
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

    if (!runId || !isValidUuid(runId)) {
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

  if (serveFrontend) {
    if (!isProd) {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } else {
      const distDir = path.resolve(projectRoot, "dist");
      app.use(
        express.static(distDir, {
          maxAge: "1d",
          setHeaders(res, filePath) {
            if (filePath.endsWith(".html")) {
              res.setHeader("Cache-Control", "no-cache");
            }
          },
        })
      );
      app.get("*", (_req, res) => {
        const indexPath = path.join(distDir, "index.html");
        if (fs.existsSync(indexPath)) {
          res.sendFile(indexPath);
        } else {
          res.status(404).send("Build artifacts not found.");
        }
      });
    }
  }

  // Final safe fallback error handler (never leaks stack traces)
  app.use(
    (
      _err: unknown,
      req: Request,
      res: Response,
      _next: NextFunction
    ): void => {
      if (req.path.startsWith("/api")) {
        res.status(500).json({
          error: "Internal server error.",
          errorType: "server_error",
        });
        return;
      }
      res.status(500).send("Internal server error.");
    }
  );

  return app;
}
