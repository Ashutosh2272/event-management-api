# 1. Event Management REST API

A **Node.js + Express + PostgreSQL** REST API for managing events, users, and registrations.  
It handles **event creation**, **user registration**, **capacity limits**, and **event statistics**.

---

# 2. Setup Instructions

## 2.1 Clone the Repository
```bash
git clone https://github.com/<your-username>/event-management-api.git
cd event-management-api

 2.2 Install Dependencies
npm install

2.3 Setup PostgreSQL Database
-- Open PostgreSQL shell
psql -U postgres

-- Create database
CREATE DATABASE eventdb;
\c eventdb

-- Create tables
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL
);

CREATE TABLE events (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  date_time TIMESTAMP NOT NULL,
  location VARCHAR(100),
  capacity INT CHECK (capacity > 0 AND capacity <= 1000)
);

CREATE TABLE registrations (
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  event_id INT REFERENCES events(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, event_id)
);

2.4 Update Database Credentials

Open server.js and update your PostgreSQL credentials:

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "eventdb",
  password: "your_password",
  port: 5432,
});

2.5 Run the Server
node server.js


Server will run at: http://localhost:5000

3. API Description
3.1 Users
<!--
README for Event Management REST API
Generated: cleaned and reformatted
-->

# Event Management REST API

[![Node.js](https://img.shields.io/badge/Node.js-18.x-green)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14-blue)](https://www.postgresql.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

A small REST API built with Node.js, Express and PostgreSQL to manage events, users and registrations. It supports:

- Event creation and listing
- User creation and listing
- Registrations with capacity enforcement and duplicate prevention
- Event statistics (total registrations, remaining capacity, usage percentage)

---

## Table of Contents

1. [Requirements](#requirements)
2. [Quickstart](#quickstart)
3. [Database Setup](#database-setup)
4. [Configuration](#configuration)
5. [Running the server](#running-the-server)
6. [API Reference](#api-reference)
7. [Examples](#examples)
8. [Business rules](#business-rules)
9. [Author](#author)
10. [License](#license)

## Requirements

- Node.js (v16+ recommended)
- npm
- PostgreSQL (v12+)

## Quickstart

Clone the repository and install dependencies:

```bash
git clone https://github.com/<your-username>/event-management-api.git
cd event-management-api
npm install
```

Follow the Database Setup section next, then update database credentials in `server.js` (or your environment variables) and start the server.

## Database Setup

Open a PostgreSQL shell and run the following (adjust roles/passwords as needed):

```sql
-- create database
CREATE DATABASE eventdb;
\c eventdb

-- users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL
);

-- events table
CREATE TABLE events (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  date_time TIMESTAMP NOT NULL,
  location VARCHAR(100),
  capacity INT CHECK (capacity > 0 AND capacity <= 1000)
);

-- registrations (many-to-many)
CREATE TABLE registrations (
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  event_id INT REFERENCES events(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, event_id)
);
```

## Configuration

Update your PostgreSQL connection in `server.js` (or use environment variables). Example using `pg` Pool:

```js
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'eventdb',
  password: 'your_password',
  port: 5432,
});
```

Tip: prefer environment variables for credentials in production.

## Running the server

Start the server:

```bash
node server.js
# or if you use nodemon
npx nodemon server.js
```

The server runs by default at: http://localhost:5000

## API Reference

All responses are JSON. Use appropriate HTTP status codes for success and errors.

### Users

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST   | /users   | Create a user (body: { name, email }) |
| GET    | /users   | Get all users |

### Events

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST   | /events  | Create an event (body: { title, date_time, location, capacity }) |
| GET    | /events  | Get all events |
| GET    | /events/:id | Get event details with registered users |
| GET    | /events-upcoming | List future events (sorted by date then location) |
| GET    | /events/:id/stats | Get stats: total registrations, remaining capacity, percentage used |

### Registrations

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST   | /events/:id/register | Register a user for an event (body: { user_id }) |
| DELETE | /events/:id/cancel | Cancel a user's registration (body: { user_id }) |

## Examples

Below are sample requests and responses.

### Create User

Request

```http
POST /users
Content-Type: application/json

{
  "name": "Ashutosh",
  "email": "ashu@example.com"
}
```

Response

```json
{
  "id": 1,
  "name": "Ashutosh",
  "email": "ashu@example.com"
}
```

### Create Event

Request

```http
POST /events
Content-Type: application/json

{
  "title": "Tech Summit",
  "date_time": "2025-11-01 10:00:00",
  "location": "Delhi",
  "capacity": 500
}
```

Response

```json
{
  "message": "Event created",
  "event": {
    "id": 1,
    "title": "Tech Summit",
    "date_time": "2025-11-01T10:00:00.000Z",
    "location": "Delhi",
    "capacity": 500
  }
}
```

### Register User for Event

Request

```http
POST /events/1/register
Content-Type: application/json

{
  "user_id": 1
}
```

Response

```json
{
  "message": "User registered successfully"
}
```

### Get Event Details

Request

```http
GET /events/1
```

Response

```json
{
  "id": 1,
  "title": "Tech Summit",
  "date_time": "2025-11-01T10:00:00.000Z",
  "location": "Delhi",
  "capacity": 500,
  "registered_users": [
    {
      "id": 1,
      "name": "Ashutosh",
      "email": "ashu@example.com"
    }
  ]
}
```

### Event Stats

Request

```http
GET /events/1/stats
```

Response

```json
{
  "event_id": 1,
  "total_registrations": 1,
  "remaining_capacity": 499,
  "percentage_used": "0.20%"
}
```

## Business rules

- Event capacity must be between 1 and 1000.
- Duplicate registrations are prevented (user cannot register twice for same event).
- Registrations for past events are not allowed.
- Upcoming events are returned sorted by date, then by location.
- Endpoints return appropriate HTTP status codes and JSON error messages.
- Concurrent registration/cancellation is handled to avoid capacity overbooking.

## Author

Ashutosh Maurya

Email: ashumaurya2511@gmail.com

GitHub: https://github.com/Ashutosh2272

## License

This project is licensed under the MIT License. See the LICENSE file for details.

---