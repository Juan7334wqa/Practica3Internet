import { Db, MongoClient } from "mongodb";


let client: MongoClient;
let dB: Db;
const dbName = "sample_mflix";

export const connectMongoDB = async (): Promise<void> => {
  try {
    const mongoUrl = `mongodb+srv://Juan7334wei123456789:1410624780WeiJuan@cluster0.nqmqrbp.mongodb.net/?appName=Cluster0`;

    client = new MongoClient(mongoUrl);
    await client.connect();
    dB = client.db(dbName);
    console.log("Connected to mongodb at db " + dbName);
  } catch (error) {
    console.log("Error mongo: ", error);
  }
};

export const getDb = ():Db => dB;