import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  instagram_followers: integer("instagram_followers").default(0).notNull(),
  x_followers: integer("x_followers").default(0).notNull(),
  discord_followers: integer("discord_followers").default(0).notNull(),
  fade_followers: integer("fade_followers").default(0).notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const updateFollowersSchema = createInsertSchema(users).pick({
  instagram_followers: true,
  x_followers: true,
  discord_followers: true,
  fade_followers: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpdateFollowers = z.infer<typeof updateFollowersSchema>;
export type User = typeof users.$inferSelect;
