const express = require("express");
require("dotenv").config();

const eventsRoutes = require("./routes/events");
const bookingsRoutes = require("./routes/bookings");
const usersRoutes = require("./routes/users");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(express.json());

app.use("/events", eventsRoutes);
app.use("/bookings", bookingsRoutes);
app.use("/users", usersRoutes);

app.use((req, res) => {
  return res.status(404).json({ error: "Route not found" });
});

app.use(errorHandler);

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
