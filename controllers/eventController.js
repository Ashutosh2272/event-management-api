const pool = require('../config/db');

// Create Event
exports.createEvent = async (req, res) => {
  try {
    const { title, date_time, location, capacity } = req.body;

    if (!title || !date_time || !location || !capacity || capacity <= 0 || capacity > 1000) {
      return res.status(400).json({ error: "Invalid input or capacity" });
    }

    const result = await pool.query(
      `INSERT INTO events(title, date_time, location, capacity) 
       VALUES($1,$2,$3,$4) RETURNING id`,
      [title, date_time, location, capacity]
    );

    res.status(201).json({ eventId: result.rows[0].id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get Event in Details
exports.getEventDetails = async (req, res) => {
  try {
    const eventId = req.params.id;
    const event = await pool.query(`SELECT * FROM events WHERE id = $1`, [eventId]);
    if (!event.rows.length) return res.status(404).json({ error: "Event not found" });

    const users = await pool.query(
      `SELECT u.id, u.name, u.email 
       FROM registrations r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.event_id = $1`,
      [eventId]
    );

    res.json({ ...event.rows[0], registeredUsers: users.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Register for Event
exports.registerUser = async (req, res) => {
  try {
    const { userId } = req.body;
    const eventId = req.params.id;

    const event = await pool.query(`SELECT * FROM events WHERE id=$1`, [eventId]);
    if (!event.rows.length) return res.status(404).json({ error: "Event not found" });

    const now = new Date();
    if (new Date(event.rows[0].date_time) < now) {
      return res.status(400).json({ error: "Cannot register for past events" });
    }

    const registrationCount = await pool.query(
      `SELECT COUNT(*) FROM registrations WHERE event_id=$1`,
      [eventId]
    );
    if (parseInt(registrationCount.rows[0].count) >= event.rows[0].capacity) {
      return res.status(400).json({ error: "Event is full" });
    }

    const alreadyRegistered = await pool.query(
      `SELECT * FROM registrations WHERE user_id=$1 AND event_id=$2`,
      [userId, eventId]
    );
    if (alreadyRegistered.rows.length) {
      return res.status(400).json({ error: "User already registered" });
    }

    await pool.query(
      `INSERT INTO registrations(user_id, event_id) VALUES($1,$2)`,
      [userId, eventId]
    );

    res.status(200).json({ message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Cancel Registration
exports.cancelRegistration = async (req, res) => {
  try {
    const { userId } = req.body;
    const eventId = req.params.id;

    const result = await pool.query(
      `DELETE FROM registrations WHERE user_id=$1 AND event_id=$2 RETURNING *`,
      [userId, eventId]
    );

    if (!result.rows.length) return res.status(400).json({ error: "User not registered for this event" });

    res.json({ message: "Registration cancelled successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// List of Upcoming Events
exports.upcomingEvents = async (req, res) => {
  try {
    const now = new Date();
    const events = await pool.query(
      `SELECT * FROM events WHERE date_time > $1 ORDER BY date_time ASC, location ASC`,
      [now]
    );
    res.json(events.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Event Stats
exports.eventStats = async (req, res) => {
  try {
    const eventId = req.params.id;
    const event = await pool.query(`SELECT * FROM events WHERE id=$1`, [eventId]);
    if (!event.rows.length) return res.status(404).json({ error: "Event not found" });

    const regCount = await pool.query(
      `SELECT COUNT(*) FROM registrations WHERE event_id=$1`,
      [eventId]
    );

    const totalRegistered = parseInt(regCount.rows[0].count);
    const remaining = event.rows[0].capacity - totalRegistered;
    const percentageUsed = ((totalRegistered / event.rows[0].capacity) * 100).toFixed(2);

    res.json({ totalRegistered, remainingCapacity: remaining, percentageUsed });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
