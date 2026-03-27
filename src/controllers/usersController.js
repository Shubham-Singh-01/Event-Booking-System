const pool = require("../db");

function createError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function isValidEmail(value) {
  if (typeof value !== "string") {
    return false;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

async function createUser(req, res, next) {
  try {
    const { name, email } = req.body;

    if (typeof name !== "string" || !name.trim() || !isValidEmail(email)) {
      throw createError(400, "Invalid input");
    }

    const [result] = await pool.execute("INSERT INTO users (name, email) VALUES (?, ?)", [
      name.trim(),
      email.trim().toLowerCase(),
    ]);

    return res.status(201).json({
      id: result.insertId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
    });
  } catch (error) {
    if (error && error.code === "ER_DUP_ENTRY") {
      return next(createError(409, "Email already exists"));
    }

    return next(error);
  }
}

async function getUserBookings(req, res, next) {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      throw createError(400, "Invalid input");
    }

    const [userRows] = await pool.execute("SELECT id FROM users WHERE id = ?", [userId]);
    if (userRows.length === 0) {
      throw createError(404, "User not found");
    }

    const [rows] = await pool.execute(
      "SELECT id, user_id, event_id, booking_code, booking_date FROM bookings WHERE user_id = ? ORDER BY booking_date DESC",
      [userId]
    );

    return res.status(200).json(rows);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createUser,
  getUserBookings,
};
