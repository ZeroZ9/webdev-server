import mongoose from "mongoose";

// parent null = a discussion, otherwise the discussion or reply it answers
const followupSchema = new mongoose.Schema(
  {
    _id: String,
    post: { type: String, ref: "PazzaPostModel", required: true },
    parent: { type: String, default: null },
    author: { type: String, ref: "UserModel", required: true },
    content: { type: String, required: true },
    resolved: { type: Boolean, default: false },
    createdAt: String,
    updatedAt: String,
  },
  { collection: "pazzaFollowups" },
);
export default followupSchema;
