import express from "express";
import "dotenv/config";
import mongoose from "mongoose";
import Hello from "./Hello";
import Lab5 from "./Lab5/index";
import Lab6 from "./Lab6/index";
import cors from "cors";
import UserRoutes from "./Kambaz/Users/routes";
import "dotenv/config";
import session from "express-session";
import CoursesRoutes from "./Kambaz/Courses/routes";
import ModuleRoutes from "./Kambaz/Modules/routes";
import AssignmentRoutes from "./Kambaz/Assignments/routes";
import EnrollmentRoutes from "./Kambaz/Enrollments/routes";
import PazzaRoutes from "./Kambaz/Pazza/routes";

const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING ||
  "mongodb://127.0.0.1:27017/kambaz";
// If MongoDB can't be reached, log it and keep the server running,
// so /lab6/connection can report the problem instead of the server crashing
try {
  await mongoose.connect(CONNECTION_STRING, { serverSelectionTimeoutMS: 5000 });
  console.log(`Connected to MongoDB database "${mongoose.connection.name}"`);
} catch (error) {
  console.error("Could not connect to MongoDB:", error.message);
}

const app = express();
app.use(cors({
  credentials: true,
  origin: process.env.CLIENT_URL || "http://localhost:3000",
}));
const sessionOptions = {
  secret: process.env.SESSION_SECRET || "kambaz",
  resave: false,
  saveUninitialized: false,
};
if (process.env.SERVER_ENV !== "development") {
  sessionOptions.proxy = true;
  sessionOptions.cookie = {
    sameSite: "none",
    secure: true,
  };
}
app.use(session(sessionOptions));
app.use(express.json());

UserRoutes(app);
CoursesRoutes(app);
ModuleRoutes(app);
AssignmentRoutes(app);
EnrollmentRoutes(app);
PazzaRoutes(app);
Lab5(app);
Lab6(app);
Hello(app);
app.listen(process.env.PORT || 4000)