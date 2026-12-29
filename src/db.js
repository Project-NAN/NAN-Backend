import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI);

export async function connectDB() {
  await client.connect();
  const db = client.db(process.env.DB_NAME);
  await db.command({ ping: 1 });
  console.log('Connected to MongoDB');
  return db;
}

export async function closeDB() {
  await client.close();
}
