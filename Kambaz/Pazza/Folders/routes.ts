import FoldersDao from "./dao";
import PostsDao from "../Posts/dao";
import { currentUserOr401, isInstructor } from "../access";

const MAX_LENGTH = 30;

export default function FolderRoutes(app) {
  const dao = FoldersDao();
  const postsDao = PostsDao();

  // signed in instructors only, otherwise 401 / 403 and null
  const instructorOr403 = (req, res) => {
    const user = currentUserOr401(req, res);
    if (!user) return null;
    if (!isInstructor(user)) {
      res.status(403).json({ message: "Only instructors can manage folders" });
      return null;
    }
    return user;
  };

  // "" when ok, otherwise the message for a 400
  const checkName = (name) => {
    if (!name) return "Folder name is required";
    if (name.length > MAX_LENGTH)
      return `Folder name must be ${MAX_LENGTH} characters or fewer`;
    return "";
  };

  const findFoldersForCourse = async (req, res) => {
    if (!currentUserOr401(req, res)) return;
    const folders = await dao.findOrSeedFoldersForCourse(req.params.courseId);
    res.json(folders);
  };

  const createFolder = async (req, res) => {
    if (!instructorOr403(req, res)) return;
    const { courseId } = req.params;
    const name = (req.body.name ?? "").trim();
    const problem = checkName(name);
    if (problem) return res.status(400).json({ message: problem });
    if (await dao.nameTaken(courseId, name))
      return res
        .status(400)
        .json({ message: "A folder with this name already exists" });
    res.json(await dao.createFolder(courseId, name));
  };

  // rename keeps the _id, so posts stay in the folder
  const renameFolder = async (req, res) => {
    if (!instructorOr403(req, res)) return;
    const folder = await dao.findFolderById(req.params.folderId);
    if (!folder) return res.status(404).json({ message: "Folder not found" });
    const name = (req.body.name ?? "").trim();
    const problem = checkName(name);
    if (problem) return res.status(400).json({ message: problem });
    if (await dao.nameTaken(folder.course, name, folder._id))
      return res
        .status(400)
        .json({ message: "A folder with this name already exists" });
    res.json(await dao.renameFolder(folder._id, name));
  };

  // body: { folderIds }, posts lose those folders but stay
  const deleteFolders = async (req, res) => {
    if (!instructorOr403(req, res)) return;
    const folderIds = req.body.folderIds ?? [];
    await dao.deleteFolders(req.params.courseId, folderIds);
    await postsDao.removeFolders(req.params.courseId, folderIds);
    res.sendStatus(200);
  };

  app.get("/api/courses/:courseId/pazza/folders", findFoldersForCourse);
  app.post("/api/courses/:courseId/pazza/folders", createFolder);
  app.delete("/api/courses/:courseId/pazza/folders", deleteFolders);
  app.put("/api/pazza/folders/:folderId", renameFolder);
}
