import app from "./app";
import { connectToMongoDB } from "./config/db";

async function startServer() {
  try {
    await connectToMongoDB();
    
    app.listen(5000, () => {
      console.log("Server is running on http://localhost:5000");
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();