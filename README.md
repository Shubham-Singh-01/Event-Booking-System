# Event Booking System

Hi,

This is a small backend service I built using Node.js, Express, and MySQL for managing events and ticket bookings.

I’ve kept the design intentionally simple and focused on getting the core behavior right — especially preventing overbooking when multiple requests hit at the same time.

---

## Before You Run It

You’ll need:

* Node.js (v18+)
* MySQL (v8+)

---

## Setup

### 1. Install dependencies

```bash
npm install
```

---

### 2. Create the database

You can run this in MySQL Workbench or CLI:

```sql
CREATE DATABASE IF NOT EXISTS event_booking;
```

---

### 3. Import the schema

```bash
mysql -u root -p event_booking < sql/schema.sql
```

---

### 4. Configure environment variables

Create a `.env` file:

```bash
copy .env.example .env
```

Then update it with your MySQL credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=event_booking
PORT=3000
```

---

## Running the Project

For development:

```bash
npm run dev
```

For normal run:

```bash
npm start
```

Once the server starts, the API will be available at:

```
http://localhost:3000
```

---

## Running with Docker (optional)

If you prefer not to set up MySQL manually, you can run everything using Docker.

### Start everything

```bash
docker compose up --build
```

(or `docker-compose up --build` depending on your setup)

### Stop everything

```bash
docker compose down
```

### Notes

* The API runs on `http://localhost:3000`
* MySQL is exposed on port `3307`
* The schema is automatically loaded on first run
* The app waits for the database to be ready before starting

If you want a clean reset:

```bash
docker compose down -v
docker compose up --build
```

---

## How I tested it

I used the Postman collection (`postman.json`) and followed this flow:

1. Create an event
2. Create a user (helper endpoint)
3. Book tickets for that event
4. Try booking beyond capacity (should fail)
5. Use the booking code in the attendance endpoint

---

## Endpoints

* `GET /events`
* `POST /events`
* `POST /bookings`
* `GET /users/:id/bookings`
* `POST /events/:id/attendance`

Helper:

* `POST /users`

---

## Key decisions (important)

* Booking is handled inside a transaction with row-level locking (`SELECT ... FOR UPDATE`) so tickets never go below zero.
* I used `READ COMMITTED` isolation to keep behavior predictable.
* The booking code is generated and returned after each booking.
* The attendance endpoint is implemented as a read-only lookup based on booking data (no separate attendance table).
* I allowed multiple bookings per user per event since the requirement didn’t restrict it.

---

## Documentation

* OpenAPI spec: `swagger.yaml`
* Postman collection: `postman.json`

---

## Final note

I’ve deliberately avoided adding extra features and focused on making sure the required functionality works correctly and is easy to verify.

If you follow the steps above, the project should run without any issues.
