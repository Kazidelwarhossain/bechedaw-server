import "dotenv/config";
import app from "./app.js";

const port = process.env.PORT || 8000;

if (process.env.NODE_ENV !== "production") {
  app.listen(port, () => console.log(`Server on port ${port}`));
}

export default app;
