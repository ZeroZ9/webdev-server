import mongoose from "mongoose";

// any number of answers per post, role says which section it goes in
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
export default answerSchema;
