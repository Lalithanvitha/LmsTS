import "dotenv/config";

// @ts-ignore
import * as pg from "pg";
const { Pool } = pg;
import { MongoClient } from "mongodb";

async function migrate() {
  // PostgreSQL connection
  const pool = new Pool({
    user: process.env.PG_USER,
    host: process.env.PG_HOST,
    database: process.env.PG_NAME,
    password: process.env.PG_PASSWORD,
    port: process.env.PG_PORT,
  });

  // MongoDB connection
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error("MONGO_URI environment variable is not set");
  }

  const mongoClient = new MongoClient(mongoUri);

  await mongoClient.connect();

  const db = mongoClient.db("companyDB");

  // Migrate users
  const roles = (await pool.query("SELECT * FROM roles")).rows;

  if (roles.length) {
    await db.collection("roles").insertMany(roles);
  }

  console.log("Migration completed");

  await pool.end();
  await mongoClient.close();
}

migrate().catch(console.error);
