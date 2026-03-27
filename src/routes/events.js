const express = require("express");
const { getEvents, createEvent, checkAttendance } = require("../controllers/eventsController");

const router = express.Router();

router.get("/", getEvents);
router.post("/", createEvent);
router.post("/:id/attendance", checkAttendance);

module.exports = router;
