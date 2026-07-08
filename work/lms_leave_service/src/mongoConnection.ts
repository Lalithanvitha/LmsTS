import { MongoClient } from "mongodb";

let db: unknown;

const connectMongoDB = async () => {
  const client = await MongoClient.connect(process.env.MONGO_URI!);

  db = client.db("companyDB");

  console.log("MongoDB Connected");
};

const getMongoDb = () => db;

export { connectMongoDB, getMongoDb };
