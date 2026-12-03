import EnrollmentsDao from "./dao";

export default function EnrollmentRoutes(app) {
  const dao = EnrollmentsDao();

  const getUserId = (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return null;
    }
    return currentUser._id;
  };

  const enrollUserInCourse = async (req, res) => {
    const userId = getUserId(req, res);
    if (!userId) return;
    await dao.enrollUserInCourse(userId, req.params.courseId);
    res.sendStatus(200);
  };

  const unenrollUserFromCourse = async (req, res) => {
    const userId = getUserId(req, res);
    if (!userId) return;
    await dao.unenrollUserFromCourse(userId, req.params.courseId);
    res.sendStatus(200);
  };

  // the book's routes, user id in the path, "current" means the signed in user
  const userIdFromPath = (req, res) => {
    const { uid } = req.params;
    if (uid !== "current") return uid;
    return getUserId(req, res);
  };

  const enrollUserById = async (req, res) => {
    const userId = userIdFromPath(req, res);
    if (!userId) return;
    await dao.enrollUserInCourse(userId, req.params.cid);
    res.sendStatus(200);
  };

  const unenrollUserById = async (req, res) => {
    const userId = userIdFromPath(req, res);
    if (!userId) return;
    await dao.unenrollUserFromCourse(userId, req.params.cid);
    res.sendStatus(200);
  };

  const findMyEnrollments = async (req, res) => {
    const userId = getUserId(req, res);
    if (!userId) return;
    const enrollments = await dao.findEnrollmentsForUser(userId);
    res.json(enrollments);
  };

  const findUsersForCourse = async (req, res) => {
    const users = await dao.findUsersForCourse(req.params.courseId);
    res.json(users);
  };

  app.get("/api/users/current/enrollments", findMyEnrollments);
  app.post("/api/courses/:courseId/enrollments", enrollUserInCourse);
  app.delete("/api/courses/:courseId/enrollments", unenrollUserFromCourse);
  app.get("/api/courses/:courseId/users", findUsersForCourse);
  app.post("/api/users/:uid/courses/:cid", enrollUserById);
  app.delete("/api/users/:uid/courses/:cid", unenrollUserById);
}
