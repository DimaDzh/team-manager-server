/*
  Warnings:

  - You are about to drop the column `date` on the `Event` table. All the data in the column will be lost.
  - You are about to drop the column `location` on the `Event` table. All the data in the column will be lost.
  - Added the required column `end` to the `Event` table without a default value. This is not possible if the table is not empty.
  - Added the required column `start` to the `Event` table without a default value. This is not possible if the table is not empty.

*/

-- AlterEnum
ALTER TYPE "EventType" ADD VALUE 'OTHER';

-- CreateTable for Location first
CREATE TABLE "Location" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- Add new columns to Event table with temporary defaults
ALTER TABLE "Event" 
ADD COLUMN "start" TIMESTAMP(3),
ADD COLUMN "end" TIMESTAMP(3),
ADD COLUMN "isAllDay" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "locationId" TEXT,
ADD COLUMN "recurrenceRule" TEXT;

-- Migrate existing data: use existing date as start, add 2 hours for end
UPDATE "Event" 
SET "start" = "date",
    "end" = "date" + INTERVAL '2 hours'
WHERE "start" IS NULL;

-- Create locations from existing location strings
INSERT INTO "Location" ("id", "name", "createdAt", "updatedAt")
SELECT 
    gen_random_uuid(),
    location,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM (
    SELECT DISTINCT location
    FROM "Event" 
    WHERE location IS NOT NULL AND location != ''
) AS distinct_locations;

-- Update events to reference the new locations
UPDATE "Event" 
SET "locationId" = l.id
FROM "Location" l
WHERE "Event".location = l.name AND "Event".location IS NOT NULL;

-- Now make the new columns required
ALTER TABLE "Event" 
ALTER COLUMN "start" SET NOT NULL,
ALTER COLUMN "end" SET NOT NULL;

-- Drop old columns
ALTER TABLE "Event" 
DROP COLUMN "date",
DROP COLUMN "location";

-- Add foreign key constraint
ALTER TABLE "Event" ADD CONSTRAINT "Event_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;
