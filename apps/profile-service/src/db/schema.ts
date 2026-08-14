import { pgTable, serial, text, timestamp, varchar } from 'drizzle-orm/pg-core';

export const profiles = pgTable('profiles', {
  id: serial('id').primaryKey(),
  userId: serial('user_id').notNull().unique(),
  firstName: varchar('first_name', { length: 50 }).notNull().default(''),
  lastName: varchar('last_name', { length: 50 }).notNull().default(''),
  bio: text('bio').notNull().default(''),
  avatarUrl: varchar('avatar_url', { length: 200 }).notNull().default(''),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
