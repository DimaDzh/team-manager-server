#!/bin/sh

# Wait for database to be ready
echo "Waiting for database to be ready..."
while ! nc -z db 5432; do
  sleep 1
done
echo "Database is ready!"

# Run database migrations
echo "Running database migrations..."
npx prisma migrate deploy

# Seed the database (optional - you might want to remove this in production)
echo "Seeding database..."
npx prisma db seed || echo "Seeding failed or no seed script found"

# Start the application
echo "Starting application..."
exec "$@"
