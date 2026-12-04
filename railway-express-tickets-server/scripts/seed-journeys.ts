import { db } from "@/config/db";
import { ObjectId } from "mongodb";

async function seedJourneys() {
  console.log("Seeding 20 random journeys...");

  // Get operator users to assign as creators
  const operators = await db.collection("users").find({ role: "operator" }).toArray();
  
  if (operators.length === 0) {
    console.log("No operators found. Please run seed-dummy-users.ts first.");
    process.exit(1);
  }

  const stations = [
    "Dhaka", "Chittagong", "Rajshahi", "Khulna", "Sylhet", "Barisal", "Rangpur", "Comilla",
    "Narayanganj", "Gazipur", "Mymensingh", "Jessore", "Bogra", "Dinajpur", "Pabna",
    "Kushtia", "Tangail", "Jamalpur", "Naogaon", "Faridpur", "Brahmanbaria", "Kishoreganj",
    "Moulvibazar", "Habiganj", "Sunamganj", "Netrokona", "Sherpur", "Meherpur", "Chuadanga",
    "Jhenaidah", "Magura", "Narail", "Satkhira", "Bagerhat", "Pirojpur", "Jhalokati", "Barguna",
    "Patuakhali", "Bhola", "Lakshmipur", "Noakhali", "Feni", "Chandpur", "Munshiganj", "Manikganj"
  ];

  const currencies = ["BDT", "USD", "EUR"];
  
  // Generate random dates within next 90 days
  const getRandomDate = () => {
    const days = Math.floor(Math.random() * 90) + 1;
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().split("T")[0]; // YYYY-MM-DD
  };

  // Generate random time
  const getRandomTime = () => {
    const hour = Math.floor(Math.random() * 18) + 5; // 5 AM to 11 PM
    const minute = Math.random() < 0.5 ? "00" : "30";
    return `${hour.toString().padStart(2, "0")}:${minute}`;
  };

  // Generate unique journey code
  const getRandomCode = (existingCodes: Set<string>) => {
    let code: string;
    do {
      const prefix = ["REX", "BEX", "DEX", "SEX", "MEX", "KEX", "REX", "JEX"][Math.floor(Math.random() * 8)];
      const number = Math.floor(Math.random() * 900) + 100;
      code = `${prefix}-${number}`;
    } while (existingCodes.has(code));
    existingCodes.add(code);
    return code;
  };

  // Calculate arrival time (2-12 hours after departure)
  const getArrivalTime = (departureTime: string, travelDate: string) => {
    const [depHour, depMinute] = departureTime.split(":").map(Number);
    const depDate = new Date(`${travelDate}T${departureTime}`);
    const hoursToAdd = Math.floor(Math.random() * 10) + 2; // 2-12 hours
    depDate.setHours(depDate.getHours() + hoursToAdd);
    return depDate.toISOString();
  };

  const existingJourneys = await db.collection("journeys").find({}).toArray();
  const existingCodes = new Set(existingJourneys.map(j => j.code));
  
  const journeysToCreate = [];

  for (let i = 0; i < 20; i++) {
    const travelDate = getRandomDate();
    const departureTime = getRandomTime();
    const departureAt = new Date(`${travelDate}T${departureTime}`);
    const arrivalAt = new Date(getArrivalTime(departureTime, travelDate));
    
    // Ensure arrival is after departure
    if (arrivalAt <= departureAt) {
      arrivalAt.setHours(arrivalAt.getHours() + 2);
    }

    const origin = stations[Math.floor(Math.random() * stations.length)];
    let destination = stations[Math.floor(Math.random() * stations.length)];
    while (destination === origin) {
      destination = stations[Math.floor(Math.random() * stations.length)];
    }

    const journey = {
      code: getRandomCode(existingCodes),
      travelDate,
      origin,
      destination,
      departureAt,
      arrivalAt,
      fareMinor: Math.floor(Math.random() * 450000) + 50000, // 500 - 5000 in minor units
      currency: currencies[Math.floor(Math.random() * currencies.length)],
      seatCapacity: Math.floor(Math.random() * 90) + 10, // 10-100 seats
      active: Math.random() > 0.2, // 80% active
      createdBy: operators[Math.floor(Math.random() * operators.length)]._id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    journeysToCreate.push(journey);
  }

  // Insert all journeys
  if (journeysToCreate.length > 0) {
    const result = await db.collection("journeys").insertMany(journeysToCreate);
    console.log(`Inserted ${result.insertedCount} journeys.`);
    
    for (const journey of journeysToCreate) {
      console.log(`  - ${journey.code}: ${journey.origin} → ${journey.destination} on ${journey.travelDate} (${journey.active ? "Active" : "Inactive"})`);
    }
  }

  console.log("Done seeding journeys.");
}

seedJourneys().catch((err) => {
  console.error("Failed to seed journeys:", err);
  process.exit(1);
});