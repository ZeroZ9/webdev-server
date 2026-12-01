import { v4 as uuidv4 } from "uuid";
import model from "./model";

// every new course starts with these
const DEFAULT_FOLDER_NAMES = [
  "hw1",
  "hw2",
  "hw3",
  "hw4",
  "hw5",
  "hw6",
  "project",
  "exam",
  "logistics",
  "other",
  "office_hours",
];

export default function FoldersDao() {
  const findFoldersForCourse = (courseId) => model.find({ course: courseId });

  const findFolderById = (folderId) => model.findById(folderId);

  // the first time a course opens pazza it gets the default folders
  async function findOrSeedFoldersForCourse(courseId) {
    const folders = await findFoldersForCourse(courseId);
    if (folders.length > 0) return folders;
    await model.insertMany(
      DEFAULT_FOLDER_NAMES.map((name) => ({
        _id: uuidv4(),
        course: courseId,
        name,
      })),
    );
    return findFoldersForCourse(courseId);
  }

  // case insensitive, so "HW1" and "hw1" count as the same
  async function nameTaken(courseId, name, exceptId?) {
    const folders = await findFoldersForCourse(courseId);
    return folders.some(
      (f) =>
        f._id !== exceptId && f.name.toLowerCase() === name.toLowerCase(),
    );
  }

  const createFolder = (courseId, name) =>
    model.create({ _id: uuidv4(), course: courseId, name });

  async function renameFolder(folderId, name) {
    await model.updateOne({ _id: folderId }, { $set: { name } });
    return model.findById(folderId);
  }

  const deleteFolders = (courseId, folderIds) =>
    model.deleteMany({ course: courseId, _id: { $in: folderIds } });

  return {
    findOrSeedFoldersForCourse,
    findFolderById,
    nameTaken,
    createFolder,
    renameFolder,
    deleteFolders,
  };
}
