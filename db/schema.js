import { pgTable, text, timestamp, varchar, uuid, jsonb, integer } from 'drizzle-orm/pg-core';


export const uploads = pgTable('uploads', {
  id: uuid('id').primaryKey().defaultRandom(),
  imageUrl: text('image_url').notNull(),
  analysisResult: text('analysis_result'),
  userGoals: text('user_goals'),
  budget: varchar('budget', { length: 50 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});


export const productRecommendations = pgTable('product_recommendations', {
  id: uuid('id').primaryKey().defaultRandom(),
  uploadId: uuid('upload_id').references(() => uploads.id).notNull(),
  skinIssue: varchar('skin_issue', { length: 100 }),
  productName: text('product_name').notNull(),
  brand: varchar('brand', { length: 100 }),
  description: text('description'),
  keyIngredients: jsonb('key_ingredients'), // Store array as JSONB
  priceInRupees: varchar('price_in_rupees', { length: 50 }),
  buyLink: text('buy_link'),
  imageUrl: text('image_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});


export const routineTips = pgTable('routine_tips', {
  id: uuid('id').primaryKey().defaultRandom(),
  uploadId: uuid('upload_id').references(() => uploads.id).notNull(),
  routineData: jsonb('routine_data').notNull(), // Store complete routine as JSONB
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
