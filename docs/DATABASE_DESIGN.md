# Database Design

## Schema Overview

The **AI Smart Crop Disease Detection System** relies on a relational data model implemented in **PostgreSQL 14+** and managed through **Drizzle ORM**. The database is designed to balance ACID compliance, relational referential integrity, rapid write throughput for diagnostic logging, and efficient analytical aggregation for farm dashboards.

The core schema consists of three interconnected primary entities:
1. **`users`**: Manages user profiles, role-based authorization, and credential security.
2. **`diseases`**: Functions as the authoritative agronomic knowledge base, cataloging all 38 PlantVillage crop-disease combinations, botanical pathogen classifications, symptoms, and certified treatment regimens.
3. **`predictions`**: Preserves an immutable historical audit trail of all foliar scans, linking uploaded images, model inference confidence distributions, agronomic associations, and user feedback.

---

## Entity Relationship Diagram

### ASCII ERD

```
    +-------------------------------------------------------------+
    |                            USERS                            |
    +-------------------------------------------------------------+
    | PK  id             : UUID (gen_random_uuid())               |
    | UQ  email          : VARCHAR(255) NOT NULL                  |
    |     password_hash  : VARCHAR(255) NOT NULL                  |
    |     full_name      : VARCHAR(100) NOT NULL                  |
    |     role           : VARCHAR(50) DEFAULT 'farmer'           |
    |     created_at     : TIMESTAMP WITH TIME ZONE DEFAULT NOW() |
    |     updated_at     : TIMESTAMP WITH TIME ZONE DEFAULT NOW() |
    +------------------------------+------------------------------+
                                   |
                                   | 1
                                   |
                                   | has many
                                   |
                                   | 0..*
    +------------------------------v------------------------------+
    |                         PREDICTIONS                         |
    +-------------------------------------------------------------+
    | PK  id               : UUID (gen_random_uuid())             |
    | FK  user_id          : UUID NULLABLE (ON DELETE SET NULL)   |
    | FK  disease_id       : INTEGER NOT NULL (ON DELETE RESTRICT)|
    |     confidence       : REAL NOT NULL                        |
    |     top3_predictions : JSONB NOT NULL                       |
    |     image_path       : VARCHAR(512) NOT NULL                |
    |     image_name       : VARCHAR(255) NOT NULL                |
    |     feedback_correct : BOOLEAN NULLABLE                     |
    |     notes            : TEXT NULLABLE                        |
    |     created_at       : TIMESTAMP WITH TIME ZONE DEFAULT NOW()|
    +------------------------------^------------------------------+
                                   |
                                   | 0..*
                                   |
                                   | classifies
                                   |
                                   | 1
    +------------------------------+------------------------------+
    |                          DISEASES                           |
    +-------------------------------------------------------------+
    | PK  id                 : SERIAL                             |
    | UQ  disease_code       : VARCHAR(100) NOT NULL              |
    |     crop_name          : VARCHAR(100) NOT NULL              |
    |     disease_name       : VARCHAR(150) NOT NULL              |
    |     scientific_name    : VARCHAR(200)                       |
    |     pathogen_type      : VARCHAR(50) NOT NULL               |
    |     description        : TEXT NOT NULL                      |
    |     symptoms           : TEXT NOT NULL                      |
    |     cultural_treatment : TEXT NOT NULL                      |
    |     chemical_treatment : TEXT NOT NULL                      |
    |     severity_level     : VARCHAR(30) DEFAULT 'moderate'     |
    |     created_at         : TIMESTAMP WITH TIME ZONE DEFAULT NOW()|
    +-------------------------------------------------------------+
```

### Mermaid ER Diagram

```mermaid
erDiagram
    USERS ||--o{ PREDICTIONS : "submits"
    DISEASES ||--o{ PREDICTIONS : "is diagnosed in"

    USERS {
        uuid id PK "gen_random_uuid()"
        string email UK "NOT NULL"
        string password_hash "NOT NULL"
        string full_name "NOT NULL"
        string role "DEFAULT 'farmer'"
        timestamp created_at "DEFAULT NOW()"
        timestamp updated_at "DEFAULT NOW()"
    }

    DISEASES {
        int id PK "SERIAL"
        string disease_code UK "e.g. Tomato___Early_blight"
        string crop_name "e.g. Tomato"
        string disease_name "e.g. Early Blight"
        string scientific_name "e.g. Alternaria solani"
        string pathogen_type "fungal | bacterial | viral | healthy"
        text description "Biological overview"
        text symptoms "Clinical foliar markers"
        text cultural_treatment "Agronomic practices"
        text chemical_treatment "Fungicide / chemical controls"
        string severity_level "low | moderate | high"
        timestamp created_at "DEFAULT NOW()"
    }

    PREDICTIONS {
        uuid id PK "gen_random_uuid()"
        uuid user_id FK "Nullable for anonymous scans"
        int disease_id FK "References DISEASES(id)"
        real confidence "Floating probability 0.0 - 1.0"
        jsonb top3_predictions "Array of top-3 differential classes"
        string image_path "Relative filesystem location"
        string image_name "Sanitized client filename"
        boolean feedback_correct "User validation flag"
        text notes "Optional agronomist commentary"
        timestamp created_at "DEFAULT NOW()"
    }
```

---

## Table Definitions

### 1. `users` Table

Stores credentials and profile details for system operators, farm owners, agronomists, and system administrators.

| Column Name | SQL Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique immutable surrogate identifier. |
| `email` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | Normalized RFC 5322 email for authentication. |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Salted BCrypt password hash (cost factor 10). |
| `full_name` | `VARCHAR(100)` | `NOT NULL` | Display name of the user or farm organization. |
| `role` | `VARCHAR(50)` | `NOT NULL`, `DEFAULT 'farmer'` | Access tier: `'farmer'`, `'agronomist'`, `'admin'`. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Account creation timestamp with timezone. |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Last profile modification timestamp. |

### 2. `diseases` Table

Authoritative botanical and pathological catalog matching all 38 classes produced by the EfficientNetB3 deep learning model.

| Column Name | SQL Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `SERIAL` | `PRIMARY KEY` | Sequential integer identifier. |
| `disease_code` | `VARCHAR(100)` | `NOT NULL`, `UNIQUE` | Direct mapping to ML label (e.g., `Tomato___Late_blight`). |
| `crop_name` | `VARCHAR(100)` | `NOT NULL` | Common crop species (e.g., `Tomato`, `Apple`, `Corn`). |
| `disease_name` | `VARCHAR(150)` | `NOT NULL` | Common disease name (e.g., `Late Blight`, `Cedar Rust`). |
| `scientific_name`| `VARCHAR(200)` | `NULLABLE` | Binomial pathogen nomenclature (e.g., *Phytophthora infestans*). |
| `pathogen_type` | `VARCHAR(50)` | `NOT NULL` | Classification: `'fungal'`, `'bacterial'`, `'viral'`, `'pest'`, `'healthy'`. |
| `description` | `TEXT` | `NOT NULL` | Comprehensive biological description of etiology. |
| `symptoms` | `TEXT` | `NOT NULL` | Foliar lesions, chlorosis, discoloration signs. |
| `cultural_treatment`| `TEXT` | `NOT NULL` | Organic practices: crop rotation, spacing, drip irrigation. |
| `chemical_treatment`| `TEXT` | `NOT NULL` | Targeted fungicides, bactericides, and dosage guides. |
| `severity_level` | `VARCHAR(30)` | `NOT NULL`, `DEFAULT 'moderate'`| Risk profile: `'low'`, `'moderate'`, `'high'`. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Record insertion timestamp. |

### 3. `predictions` Table

Historical audit log of all leaf inference events processed by the system.

| Column Name | SQL Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique diagnostic report identifier. |
| `user_id` | `UUID` | `NULLABLE`, `REFERENCES users(id) ON DELETE SET NULL` | Identifier of submitting user (null for guest scans). |
| `disease_id` | `INTEGER` | `NOT NULL`, `REFERENCES diseases(id) ON DELETE RESTRICT` | Diagnosed pathological condition. |
| `confidence` | `REAL` | `NOT NULL` | Softmax probability score $[0.0000, 1.0000]$. |
| `top3_predictions` | `JSONB` | `NOT NULL` | Array of top-3 candidate classes with probabilities. |
| `image_path` | `VARCHAR(512)`| `NOT NULL` | Stored relative filepath in `/uploads`. |
| `image_name` | `VARCHAR(255)`| `NOT NULL` | Original client filename prior to UUID storage. |
| `feedback_correct` | `BOOLEAN` | `NULLABLE` | Agronomist ground-truth validation (`true`/`false`). |
| `notes` | `TEXT` | `NULLABLE` | Field notes, field location, or inspection comments. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Precise timestamp of diagnosis. |

---

## Drizzle ORM Setup

### 1. Schema Definition (`backend/src/db/schema.ts`)

```typescript
import { pgTable, uuid, varchar, text, real, timestamp, boolean, serial, jsonb, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users Table
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  fullName: varchar('full_name', { length: 100 }).notNull(),
  role: varchar('role', { length: 50 }).notNull().default('farmer'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => {
  return {
    emailIdx: index('users_email_idx').on(table.email),
  };
});

// Diseases Table
export const diseases = pgTable('diseases', {
  id: serial('id').primaryKey(),
  diseaseCode: varchar('disease_code', { length: 100 }).notNull().unique(),
  cropName: varchar('crop_name', { length: 100 }).notNull(),
  diseaseName: varchar('disease_name', { length: 150 }).notNull(),
  scientificName: varchar('scientific_name', { length: 200 }),
  pathogenType: varchar('pathogen_type', { length: 50 }).notNull(),
  description: text('description').notNull(),
  symptoms: text('symptoms').notNull(),
  culturalTreatment: text('cultural_treatment').notNull(),
  chemicalTreatment: text('chemical_treatment').notNull(),
  severityLevel: varchar('severity_level', { length: 30 }).notNull().default('moderate'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => {
  return {
    diseaseCodeIdx: index('diseases_code_idx').on(table.diseaseCode),
    cropNameIdx: index('diseases_crop_idx').on(table.cropName),
  };
});

// Predictions Table
export const predictions = pgTable('predictions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  diseaseId: serial('disease_id').references(() => diseases.id, { onDelete: 'restrict' }).notNull(),
  confidence: real('confidence').notNull(),
  top3Predictions: jsonb('top3_predictions').notNull(),
  imagePath: varchar('image_path', { length: 512 }).notNull(),
  imageName: varchar('image_name', { length: 255 }).notNull(),
  feedbackCorrect: boolean('feedback_correct'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index('predictions_user_id_idx').on(table.userId),
    diseaseIdIdx: index('predictions_disease_id_idx').on(table.diseaseId),
    createdAtIdx: index('predictions_created_at_idx').on(table.createdAt),
    analyticsIdx: index('predictions_analytics_idx').on(table.diseaseId, table.createdAt),
  };
});

// Relational Mappings
export const usersRelations = relations(users, ({ many }) => ({
  predictions: many(predictions),
}));

export const diseasesRelations = relations(diseases, ({ many }) => ({
  predictions: many(predictions),
}));

export const predictionsRelations = relations(predictions, ({ one }) => ({
  user: one(users, {
    fields: [predictions.userId],
    references: [users.id],
  }),
  disease: one(diseases, {
    fields: [predictions.diseaseId],
    references: [diseases.id],
  }),
}));
```

### 2. Database Connection Initialization (`backend/src/config/database.ts`)

```typescript
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '../db/schema';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:admin@localhost:5432/plant_db';

export const pool = new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

export const db = drizzle(pool, { schema });
```

### 3. Drizzle Kit Configuration (`backend/drizzle.config.ts`)

```typescript
import type { Config } from 'drizzle-kit';
import * as dotenv from 'dotenv';
dotenv.config();

export default {
  schema: './src/db/schema.ts',
  out: '../drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || 'postgresql://postgres:admin@localhost:5432/plant_db',
  },
  verbose: true,
  strict: true,
} satisfies Config;
```

---

## Migration Guide

### 1. Generating SQL Migrations
Whenever schema files in `src/db/schema.ts` are modified, run `drizzle-kit generate` to generate versioned SQL migration snapshots:

```bash
cd backend
npx drizzle-kit generate
```
This produces structured, timestamped SQL migration files inside the `drizzle/` root directory (e.g., `drizzle/0000_initial_schema.sql`).

### 2. Pushing Schema Changes Directly
For local prototyping and streamlined development environments, execute `drizzle-kit push`:

```bash
cd backend
npx drizzle-kit push
```
This tool inspects the connected PostgreSQL database and directly synchronizes missing tables, foreign keys, and indexes without requiring manual SQL scripting.

### 3. Seeding the Disease Catalog
Populate the database with all 38 verified PlantVillage pathologies, descriptions, and treatment protocols:

```bash
npm run db:seed
```

### 4. Interactive Database Inspection (Drizzle Studio)
To visually inspect records, test queries, and browse tables through a local web GUI:

```bash
npx drizzle-kit studio
```
Navigate to `https://local.drizzle.studio` to inspect the live PostgreSQL database.

---

## Sample Queries

### 1. User Registration & Lookup
```typescript
import { db } from './config/database';
import { users } from './db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcrypt';

// Create User
const hashedPassword = await bcrypt.hash('SecurePassword123!', 10);
const [newUser] = await db.insert(users).values({
  email: 'farmer.john@agritech.org',
  passwordHash: hashedPassword,
  fullName: 'Johnathan Miller',
  role: 'farmer',
}).returning();

// Lookup User by Email
const [existingUser] = await db.select().from(users).where(eq(users.email, 'farmer.john@agritech.org'));
```

### 2. Diagnosis Retrieval with Relational Joins
Retrieve recent diagnosis records with full botanical details and treatments:

```typescript
import { db } from './config/database';
import { predictions, diseases } from './db/schema';
import { eq, desc } from 'drizzle-orm';

const userHistory = await db
  .select({
    predictionId: predictions.id,
    confidence: predictions.confidence,
    top3: predictions.top3Predictions,
    imagePath: predictions.imagePath,
    createdAt: predictions.createdAt,
    cropName: diseases.cropName,
    diseaseName: diseases.diseaseName,
    scientificName: diseases.scientificName,
    symptoms: diseases.symptoms,
    culturalTreatment: diseases.culturalTreatment,
    chemicalTreatment: diseases.chemicalTreatment,
    severity: diseases.severityLevel,
  })
  .from(predictions)
  .innerJoin(diseases, eq(predictions.diseaseId, diseases.id))
  .where(eq(predictions.userId, targetUserId))
  .orderBy(desc(predictions.createdAt))
  .limit(20);
```

### 3. Dashboard Analytical Aggregation (Top Diseases & Counts)
Aggregate diagnosis frequency and average confidence grouped by crop species:

```sql
SELECT 
    d.crop_name,
    d.disease_name,
    COUNT(p.id) AS total_diagnoses,
    ROUND(AVG(p.confidence)::numeric, 4) AS average_confidence,
    MAX(p.created_at) AS latest_occurrence
FROM predictions p
JOIN diseases d ON p.disease_id = d.id
WHERE p.created_at >= NOW() - INTERVAL '30 days'
GROUP BY d.crop_name, d.disease_name
ORDER BY total_diagnoses DESC
LIMIT 10;
```

---

## Indexing Strategy

To guarantee rapid sub-millisecond query execution as the prediction table scales past hundreds of thousands of records, the following indexing strategy is implemented:

1. **`users_email_idx` (B-Tree on `users.email`)**:
   - Accelerates user lookup during JWT login verification (`O(log N)` complexity).
2. **`diseases_code_idx` (B-Tree on `diseases.disease_code`)**:
   - Supports instantaneous foreign key lookups when mapping ML inference strings (e.g., `"Tomato___Late_blight"`) to relational IDs.
3. **`predictions_user_id_idx` (B-Tree on `predictions.user_id`)**:
   - Essential for rapid fetching of individual user scan histories without scanning the entire table.
4. **`predictions_created_at_idx` (B-Tree on `predictions.created_at DESC`)**:
   - Optimizes time-series filtering and chronological sorting on agricultural monitoring dashboards.
5. **`predictions_analytics_idx` (Composite B-Tree on `(disease_id, created_at)`)**:
   - Accelerates multi-column group-by operations and outbreak date range queries, avoiding costly temporary disk sorts.
