import mongoose from "mongoose";

// one shared answer per post and role
const answerSchema = new mongoose.Schema(
  {
    _id: String,
    post: { type: String, ref: "PazzaPostModel", required: true },
    author: { type: String, ref: "UserModel", required: true },
    role: { type: String, enum: ["STUDENT", "INSTRUCTOR"], required: true },
    content: { type: String, required: true },
    createdAt: String,
    updatedAt: String,
  },
  { collection: "pazzaAnswers" },
);
answerSchema.index({ post: 1, role: 1 }, { unique: true });
export default answerSchema;
