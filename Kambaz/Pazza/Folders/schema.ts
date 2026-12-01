import mongoose from "mongoose";

const folderSchema = new mongoose.Schema(
  {
    _id: String,
    course: { type: String, ref: "CourseModel", required: true },
    name: { type: String, required: true },
  },
  { collection: "pazzaFolders" },
);
export default folderSchema;
