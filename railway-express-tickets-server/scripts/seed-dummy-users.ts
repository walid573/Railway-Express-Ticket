import { db } from "@/config/db";

async function seedUsers() {
  console.log("Seeding dummy users...");

  const users = [
    {
      email: "alice.smith@example.com",
      passwordHash: "$2a$10$abcdefghijklmnopqrstuvwxyz",
      role: "passenger",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      email: "bob.jones@example.com",
      passwordHash: "$2a$10$abcdefghijklmnopqrstuvwxyz",
      role: "operator",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      email: "carol.white@example.com",
      passwordHash: "$2a$10$abcdefghijklmnopqrstuvwxyz",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      email: "david.brown@example.com",
      passwordHash: "$2a$10$abcdefghijklmnopqrstuvwxyz",
      role: "passenger",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      email: "eve.davis@example.com",
      passwordHash: "$2a$10$abcdefghijklmnopqrstuvwxyz",
      role: "passenger",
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

  console.log("Done seeding dummy users.");
}

seedUsers().catch((err) => {
  console.error("Failed to seed users:", err);
  process.exit(1);
});