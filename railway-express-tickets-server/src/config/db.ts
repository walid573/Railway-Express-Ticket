import dotenv from 'dotenv';
import { MongoClient, type Db } from 'mongodb';

dotenv.config();

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME;

if (!uri) {
  throw new Error('Missing MONGODB_URI. Copy .env.example to .env and fill it in.');
}

if (!dbName) {
  throw new Error('Missing DB_NAME. Copy .env.example to .env and fill it in.');
}

export const mongoClient: MongoClient = new MongoClient(uri);
export const db: Db = mongoClient.db(dbName);

export async function connectToMongoDB() {
  await mongoClient.connect();
  console.log('Successfully connected to MongoDB.');
  return mongoClient;
}

export async function disconnectFromMongoDB() {
  await mongoClient.close();
}
