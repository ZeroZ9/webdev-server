import mongoose from "mongoose";

// dates are iso strings, same as the client
const postSchema = new mongoose.Schema(
  {
    _id: String,
    course: { type: String, ref: "CourseModel", required: true },
    type: { type: String, enum: ["QUESTION", "NOTE"], default: "QUESTION" },
    summary: { type: String, required: true, maxlength: 100 },
    details: { type: String, required: true },
    folders: [{ type: String, ref: "PazzaFolderModel" }],
    author: { type: String, ref: "UserModel", required: true },
    visibility: {
      type: String,
      enum: ["CLASS", "INDIVIDUAL"],
      default: "CLASS",
    },
    visibleTo: [String],
    viewedBy: [String],
    createdAt: String,
    updatedAt: String,
  },
  { collection: "pazzaPosts" },
);
export default postSchema;
