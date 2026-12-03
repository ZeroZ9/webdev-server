import mongoose from "mongoose";

// lab 6 todos, stored in mongo instead of lab 5's in memory array
const todoSchema = new mongoose.Schema(
  {
    title: { type: String, default: "New Task" },
    description: { type: String, default: "" },
    completed: { type: Boolean, default: false },
  },
  { collection: "todos" },
);
export default todoSchema;
