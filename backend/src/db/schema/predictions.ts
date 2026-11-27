import { pgTable, uuid, varchar, text, numeric, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { users } from './users';
import { diseases } from './diseases';

export const predictions = pgTable('predictions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  diseaseId: uuid('disease_id').references(() => diseases.id, { onDelete: 'set null' }),
  imagePath: varchar('image_path', { length: 500 }).notNull(),
  imageOriginalName: varchar('image_original_name', { length: 255 }),
  predictedClass: varchar('predicted_class', { length: 255 }),
  confidenceScore: numeric('confidence_score', { precision: 5, scale: 4 }),
  topPredictions: jsonb('top_predictions').$type<Array<{ class: string; confidence: number }>>(),
  rawResult: jsonb('raw_result'),
  predictionStatus: varchar('prediction_status', { length: 20 }).default('completed'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Prediction = typeof predictions.$inferSelect;
export type NewPrediction = typeof predictions.$inferInsert;
