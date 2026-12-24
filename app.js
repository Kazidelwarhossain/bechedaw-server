import express from "express";
import cors from "cors";
import routes from "./routes/index.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("Bechedaw.com server is running"));
app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
