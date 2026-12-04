import { db } from "@/config/db";

async function testAdmin() {
  console.log("Testing admin functionality...");
  
  // Get all users
  const users = await db.collection("users").find().toArray();
  console.log("All users:", users.length);
  console.log("Sample user:", JSON.stringify(users[0], null, 2));
  
  // Find admin user
  const adminUser = users.find((u: any) => u.role === "admin");
  if (adminUser) {
    console.log("Admin user found:", adminUser.email, "id type:", typeof adminUser._id);
    
    // Try to update role of a passenger to admin
    const passenger = users.find((u: any) => u.role === "passenger");
    if (passenger) {
      console.log("Passenger found:", passenger.email, "id:", passenger._id);
      try {
        const result = await db.collection("users").updateOne(
          { _id: passenger._id },
          { $set: { role: "admin", updatedAt: new Date() } }
        );
        console.log("Update result:", result.modifiedCount > 0 ? "Success" : "No documents modified");
        
        const updatedUser = await db.collection("users").findOne({ _id: passenger._id });
        console.log("Updated user:", JSON.stringify(updatedUser, null, 2));
      } catch (err) {
        console.log("Error updating:", err);
      }
    }
  } else {
    console.log("No admin user found");
  }
}

testAdmin().catch(console.error);