import { db } from "@/config/db";

async function seedUsers() {
  console.log("Seeding users into BetterAuth users collection...");

  const users = [
    {
      email: "passenger@railway.com",
      passwordHash: "$2a$10$abcdefghijklmnopqrstuvwxyz",
      role: "passenger",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      email: "operator@railway.com",
      passwordHash: "$2a$10$abcdefghijklmnopqrstuvwxyz",
      role: "operator",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      email: "admin@railway.com",
      passwordHash: "$2a$10$abcdefghijklmnopqrstuvwxyz",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  for (const user of users) {
    const existing = await db.collection("users").findOne({ email: user.email });
    if (existing) {
      console.log(`User ${user.email} already exists, skipping.`);
      continue;
    }

    await db.collection("users").insertOne(user);
    console.log(`Created user: ${user.email} (role: ${user.role})`);
  }

  console.log("Done seeding users.");
}

seedUsers().catch((err) => {
  console.error("Failed to seed users:", err);
  process.exit(1);
});
