import mongoose from "mongoose";

export default function Lab6(app) {
  app.get("/lab6/connection", (req, res) => {
    const configured = !!process.env.DATABASE_CONNECTION_STRING;
    const connected = mongoose.connection.readyState === 1;

    let note;
    if (connected && configured) note = "Connected using DATABASE_CONNECTION_STRING.";
    else if (connected) note = "DATABASE_CONNECTION_STRING is not set; using the local MongoDB.";
    else if (configured) note = "DATABASE_CONNECTION_STRING is set, but the server could not connect.";
    else note = "DATABASE_CONNECTION_STRING is not set.";

    res.json({
      mongo: connected,
      database: connected
        ? mongoose.connection.name
        : configured
          ? "not connected"
          : "not configured",
      note,
    });
  });
}
