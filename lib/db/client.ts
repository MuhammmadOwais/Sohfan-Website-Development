import { Db, MongoClient } from "mongodb";

declare global {
  var __sohfanMongoClientPromise: Promise<MongoClient> | undefined;
  var __sohfanAuthMongoClient: MongoClient | undefined;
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
    serverSelectionTimeoutMS: 12000,
  });

  const promise = client.connect().catch((err) => {
    globalThis.__sohfanMongoClientPromise = undefined;
    throw err;
  });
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

  if (!globalThis.__sohfanAuthMongoClient) {
    globalThis.__sohfanAuthMongoClient = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 12000,
    });
  }
  const dbName = process.env.MONGODB_DB_NAME || "sohfan";
  return {
    client: globalThis.__sohfanAuthMongoClient,
    db: globalThis.__sohfanAuthMongoClient.db(dbName),
  };
}
