import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => c.text("PolyForge indexer API — Stage 10C will add routes"));

export default app;
