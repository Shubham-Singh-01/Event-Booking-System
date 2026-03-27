const pool = require("../db");

function createError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function isValidIsoDate(value) {
  if (typeof value !== "string") {
    return false;
  }

  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
}

async function getEvents(req, res, next) {
  try {
    const [rows] = await pool.execute(
      "SELECT id, title, description, date, total_capacity, remaining_tickets FROM events WHERE date > NOW() ORDER BY date ASC"
    );

    return res.status(200).json(rows);
  } catch (error) {
    return next(error);
  }
}

async function createEvent(req, res, next) {
  try {
    const { title, description = null, date, capacity } = req.body;

    if (typeof title !== "string" || !title.trim()) {
      throw createError(400, "Invalid input");
    }

    if (!isValidIsoDate(date)) {
      throw createError(400, "Invalid input");
    }

    const parsedCapacity = Number(capacity);
    if (!Number.isInteger(parsedCapacity) || parsedCapacity <= 0) {
      throw createError(400, "Invalid input");
    }

    const [result] = await pool.execute(
      "INSERT INTO events (title, description, date, total_capacity, remaining_tickets) VALUES (?, ?, ?, ?, ?)",
      [title.trim(), description, new Date(date), parsedCapacity, parsedCapacity]
    );

    return res.status(201).json({
      id: result.insertId,
      title: title.trim(),
      description,
      date,
      total_capacity: parsedCapacity,
      remaining_tickets: parsedCapacity,
    });
  } catch (error) {
    return next(error);
  }
}

async function checkAttendance(req, res, next) {
  try {
    const eventId = Number(req.params.id);
    const { booking_code: bookingCode } = req.body;

    if (!Number.isInteger(eventId) || eventId <= 0) {
      throw createError(400, "Invalid input");
    }

    if (typeof bookingCode !== "string" || !bookingCode.trim()) {
      throw createError(400, "Invalid input");
    }

    const [eventRows] = await pool.execute("SELECT id FROM events WHERE id = ?", [eventId]);
    if (eventRows.length === 0) {
      throw createError(404, "Event not found");
    }

    const [countRows] = await pool.execute(
      "SELECT COUNT(*) AS tickets FROM bookings WHERE event_id = ? AND booking_code = ?",
      [eventId, bookingCode.trim()]
    );

    return res.status(200).json({
      event_id: eventId,
      booking_code: bookingCode.trim(),
      tickets: countRows[0].tickets,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getEvents,
  createEvent,
  checkAttendance,
};
