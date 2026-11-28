import { MongoClient } from 'mongodb';

// MONGODB_URI points at the MongoDB running in this sandbox, database name included.
export const client = new MongoClient(process.env.MONGODB_URI);

export const products = client.db().collection('products');
