import { adminRouter } from "@/modules/admin/routes";
import express from "express";
import { createServer } from "http";

const app = express();
app.use(express.json());
app.use("/api/admin", adminRouter);

const server = createServer(app);

server.listen(5000, () => {
  console.log("API server running on http://localhost:5000");
});