import { db } from "@/config/db";
async function run() {
  const result = await db.collection("users").updateOne(
    { email: "teamspark44@gmail.com" },
    { $set: { role: "admin" } }
  );
  console.log("Update result:", JSON.stringify(result));
  process.exit(0);
}
run();
