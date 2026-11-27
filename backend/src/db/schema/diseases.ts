import { pgTable, uuid, varchar, text, jsonb, timestamp, boolean } from 'drizzle-orm/pg-core';

export const diseases = pgTable('diseases', {
  id: uuid('id').primaryKey().defaultRandom(),
  className: varchar('class_name', { length: 255 }).notNull().unique(), // PlantVillage class key
  cropName: varchar('crop_name', { length: 100 }).notNull(),
  diseaseName: varchar('disease_name', { length: 255 }).notNull(),
  isHealthy: boolean('is_healthy').default(false).notNull(),
  description: text('description'),
  symptoms: jsonb('symptoms').$type<string[]>(),
  causes: text('causes'),
  treatment: jsonb('treatment').$type<string[]>(),
  prevention: jsonb('prevention').$type<string[]>(),
  severity: varchar('severity', { length: 20 }),
  affectedParts: jsonb('affected_parts').$type<string[]>(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type Disease = typeof diseases.$inferSelect;
export type NewDisease = typeof diseases.$inferInsert;
