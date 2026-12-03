import { Db, MongoClient } from "mongodb";

declare global {
  var __sohfanMongoClientPromise: Promise<MongoClient> | undefined;
  var __sohfanIndexesPromise: Promise<void> | undefined;
}

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

export function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI environment variable is not configured. See .env.example."
    );
  }

  if (globalThis.__sohfanMongoClientPromise) {
    return globalThis.__sohfanMongoClientPromise;
  }

  const client = new MongoClient(uri, {
    maxPoolSize: 20,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 10000,
  });

  const promise = client.connect();
  globalThis.__sohfanMongoClientPromise = promise;
  return promise;
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  const dbName = process.env.MONGODB_DB_NAME || "sohfan";
  return client.db(dbName);
}

export function getSyncDbClientForBetterAuth(): {
  client: MongoClient;
  db: Db;
} | null {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;

  const client = new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });
  const dbName = process.env.MONGODB_DB_NAME || "sohfan";
  return { client, db: client.db(dbName) };
}
