import { db } from "../src/config/db";

async function run() {
  const users = await db.collection("users").find().toArray();
  console.log("All users:", JSON.stringify(users, null, 2));
  process.exit(0);
}
run();