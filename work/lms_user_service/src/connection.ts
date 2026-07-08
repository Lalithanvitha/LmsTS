import { MongoClient } from "mongodb";

const uri = process.env.MONGO_URI;

if (!uri) {
  throw new Error("MONGO_URI environment variable is required");
}

const client = new MongoClient(uri);

let db: any;

async function bootstrap() {
  try {
    await client.connect();

    db = client.db("companyDB");

    console.log("MongoDB Connected");
  } catch (err) {
    console.error("MongoDB Connection Error:", err);
  }
}

function getDb() {
  return db;
}

export { bootstrap, getDb };
