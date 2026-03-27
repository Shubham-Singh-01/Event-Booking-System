const pool = require("../db");

function createError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

async function createBooking(req, res, next) {
  const { user_id: userId, event_id: eventId } = req.body;

  if (!Number.isInteger(userId) || userId <= 0 || !Number.isInteger(eventId) || eventId <= 0) {
    return next(createError(400, "Invalid input"));
  }

  const connection = await pool.getConnection();

  try {
    await connection.query("SET TRANSACTION ISOLATION LEVEL READ COMMITTED");
    await connection.beginTransaction();

    const [eventRows] = await connection.execute(
      "SELECT id, remaining_tickets FROM events WHERE id = ? FOR UPDATE",
      [eventId]
    );

    if (eventRows.length === 0) {
      throw createError(404, "Event not found");
    }

    if (eventRows[0].remaining_tickets <= 0) {
      throw createError(409, "Tickets sold out");
    }

    const [userRows] = await connection.execute("SELECT id FROM users WHERE id = ?", [userId]);
    if (userRows.length === 0) {
      throw createError(404, "User not found");
    }

    await connection.execute("UPDATE events SET remaining_tickets = remaining_tickets - 1 WHERE id = ?", [
      eventId,
    ]);

    const bookingCode = `EV${eventId}-U${userId}-${Date.now()}`;

    await connection.execute(
      "INSERT INTO bookings (user_id, event_id, booking_code) VALUES (?, ?, ?)",
      [userId, eventId, bookingCode]
    );

    await connection.commit();

    return res.status(201).json({
      message: "Booking successful",
      booking_code: bookingCode,
    });
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      // Ignore rollback errors to preserve original failure
    }

    return next(error);
  } finally {
    connection.release();
  }
}

module.exports = {
  createBooking,
};
