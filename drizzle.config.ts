import { defineConfig } from "drizzle-kit";

try {
    process.loadEnvFile();
} catch {
    // .env may be absent in CI or container environments where env vars are injected directly
}

const rawUrl = process.env.DATABASE_URL || "";

function getDrizzleDbCredentials() {
    if (!rawUrl) {
        return { url: "" };
    }
    const parsed = new URL(rawUrl);
    const isLocal =
        parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    const caCert = process.env.DATABASE_CA_CERT?.replace(/\\n/g, "\n");

    return {
        host: parsed.hostname,
        port: Number(parsed.port || 5432),
        user: decodeURIComponent(parsed.username),
        password: decodeURIComponent(parsed.password),
        database: parsed.pathname.replace(/^\//, ""),
        ssl: isLocal
            ? false
            : caCert
              ? { rejectUnauthorized: true, ca: caCert }
              : { rejectUnauthorized: false },
    };
}

export default defineConfig({
    schema: "./db/schema.ts",
    out: "./drizzle",
    dialect: "postgresql",
    dbCredentials: getDrizzleDbCredentials(),
});
