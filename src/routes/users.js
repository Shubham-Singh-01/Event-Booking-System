const express = require("express");
const { createUser, getUserBookings } = require("../controllers/usersController");

const router = express.Router();

router.post("/", createUser);
router.get("/:id/bookings", getUserBookings);

module.exports = router;
