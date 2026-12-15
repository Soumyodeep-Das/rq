import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool, PoolConfig } from "pg";
import * as schema from "./schema";

/**
 * Builds a node-postgres PoolConfig compatible with Aiven PostgreSQL TLS.
 * Strips sslmode from the URL when configuring explicit SSL options so pg
 * does not reject Aiven's managed CA unless DATABASE_CA_CERT is provided.
 */
export function buildPoolConfig(rawUrl: string): PoolConfig {
    const parsed = new URL(rawUrl);
    const isLocal =
        parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";

    const caCert = process.env.DATABASE_CA_CERT?.replace(/\\n/g, "\n");
    parsed.searchParams.delete("sslmode");

    return {
        connectionString: parsed.toString(),
        max: 10,
        idleTimeoutMillis: 30_000,
        connectionTimeoutMillis: 10_000,
        ssl: isLocal
            ? false
            : caCert
              ? { rejectUnauthorized: true, ca: caCert }
              : { rejectUnauthorized: false },
    };
}

const globalForDb = globalThis as unknown as {
    pgPool?: Pool;
    drizzleDb?: NodePgDatabase<typeof schema>;
};

export function getDb(): NodePgDatabase<typeof schema> {
    if (globalForDb.drizzleDb) {
        return globalForDb.drizzleDb;
    }

    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
        throw new Error(
            "DATABASE_URL is not configured. Please add your Aiven PostgreSQL connection string to .env."
        );
    }

    const pool = globalForDb.pgPool ?? new Pool(buildPoolConfig(databaseUrl));
    if (process.env.NODE_ENV !== "production") {
        globalForDb.pgPool = pool;
    }

    const db = drizzle(pool, { schema });
    if (process.env.NODE_ENV !== "production") {
        globalForDb.drizzleDb = db;
    }

    return db;
}

export const db = new Proxy({} as NodePgDatabase<typeof schema>, {
    get(_target, prop, receiver) {
        const instance = getDb();
        const value = Reflect.get(instance, prop, receiver);
        return typeof value === "function" ? value.bind(instance) : value;
    },
});
