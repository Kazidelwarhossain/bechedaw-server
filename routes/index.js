import { Router } from "express";
import { db } from "../config/db.js";

const router = Router();

router.get("/health", async (req, res) => {
  await db.command({ ping: 1 });
  res.send({ status: "ok", service: "bechedaw-server", database: "connected" });
});

export default router;
