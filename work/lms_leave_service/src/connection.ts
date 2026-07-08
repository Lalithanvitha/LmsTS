import { Model } from "objection";
import Knex from "knex";
import config from "./knexfile";
import { connectMongoDB } from "./mongoConnection";

const knex = Knex(config.development);
async function bootstrap() {
  try {
    console.log("Initializing...");
    Model.knex(knex);
    console.log("postgresql connected");
    await connectMongoDB();
    console.log("application started");
  } catch (err) {
    console.error("Bootstrap failed:", err);
    process.exit(1);
  }
}

export { Model, bootstrap, knex };

/*export function raw(arg0) {
  throw new Error("Function not implemented.");
}*/
