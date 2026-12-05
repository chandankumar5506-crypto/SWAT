import "dotenv/config";
import { createApp } from "./server/app.ts";

async function startServer(): Promise<void> {
  const port = Number(process.env.PORT) || 3000;
  const app = await createApp();

  app.listen(port, "0.0.0.0", () => {
    console.log(`LearnMate AI server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start LearnMate AI server:", err);
  process.exit(1);
});
