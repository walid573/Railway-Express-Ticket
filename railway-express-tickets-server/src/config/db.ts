import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
dotenv.config();

const client = new MongoClient(
  `mongodb://${encodeURIComponent(process.env.DB_USER ?? '')}:${encodeURIComponent(process.env.DB_PASS ?? '')}@ac-qylvfvb-shard-00-00.fukpcba.mongodb.net:27017,ac-qylvfvb-shard-00-01.fukpcba.mongodb.net:27017,ac-qylvfvb-shard-00-02.fukpcba.mongodb.net:27017/?ssl=true&replicaSet=atlas-kqcepw-shard-0&authSource=admin`
);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

export const db = client.db('railwayDB')

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
  await client.close();
}