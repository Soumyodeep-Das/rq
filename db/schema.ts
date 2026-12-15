import {
    pgTable,
    uuid,
    text,
    boolean,
    integer,
    timestamp,
    index,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sessions = pgTable(
    "sessions",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        userId: uuid("user_id")
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        tokenHash: text("token_hash").notNull().unique(),
        expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [index("sessions_user_id_idx").on(table.userId)]
);

export const rqCodes = pgTable(
    "rq_codes",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        userId: uuid("user_id")
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        slug: text("slug").notNull().unique(),
        content: text("content").notNull(),
        contentType: text("content_type").$type<"url" | "text">().notNull().default("url"),
        isActive: boolean("is_active").notNull().default(true),
        scanCount: integer("scan_count").notNull().default(0),
        qrOptions: text("qr_options").notNull().default("{}"),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
        updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [index("rq_codes_user_id_idx").on(table.userId)]
);

export type UserRow = typeof users.$inferSelect;
export type RQCodeRow = typeof rqCodes.$inferSelect;
