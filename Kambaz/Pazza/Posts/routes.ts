import PostsDao from "./dao";
import AnswersDao from "../Answers/dao";
import FollowupsDao from "../Followups/dao";
import {
  canEditPost,
  canSeePost,
  currentUserOr401,
} from "../access";

// only these fields come from the body, the rest the server sets
function postFields(body) {
  const visibility = body.visibility === "INDIVIDUAL" ? "INDIVIDUAL" : "CLASS";
  return {
    type: body.type === "NOTE" ? "NOTE" : "QUESTION",
    summary: (body.summary ?? "").trim(),
    details: body.details ?? "",
    folders: Array.isArray(body.folders) ? body.folders : [],
    visibility,
    visibleTo:
      visibility === "INDIVIDUAL" && Array.isArray(body.visibleTo)
        ? body.visibleTo
        : [],
  };
}

// same checks as the post form, "" when ok
function checkPost(fields) {
  if (!fields.summary) return "Summary is required";
  if (fields.summary.length > 100)
    return "Summary must be 100 characters or fewer";
  if (!fields.details.replace(/<[^>]+>/g, "").trim())
    return "Details are required";
  if (fields.folders.length === 0) return "Select at least one folder";
  if (fields.visibility === "INDIVIDUAL" && fields.visibleTo.length === 0)
    return "Select at least one person, or post to the entire class";
  return "";
}

export default function PostRoutes(app) {
  const dao = PostsDao();
  const answersDao = AnswersDao();
  const followupsDao = FollowupsDao();

  // the post if you can see it, otherwise 404 (private posts don't leak)
  const visiblePostOr404 = async (req, res, user) => {
    const post = await dao.findPostById(req.params.postId);
    if (!post || !canSeePost(post, user)) {
      res.status(404).json({ message: "Post not found" });
      return null;
    }
    return post;
  };

  const findPostsForCourse = async (req, res) => {
    const user = currentUserOr401(req, res);
    if (!user) return;
    res.json(await dao.findVisiblePosts(req.params.courseId, user));
  };

  const createPost = async (req, res) => {
    const user = currentUserOr401(req, res);
    if (!user) return;
    const fields = postFields(req.body);
    const problem = checkPost(fields);
    if (problem) return res.status(400).json({ message: problem });
    const post = await dao.createPost({
      ...fields,
      course: req.params.courseId,
      author: user._id,
    });
    res.json(post);
  };

  const updatePost = async (req, res) => {
    const user = currentUserOr401(req, res);
    if (!user) return;
    const post = await visiblePostOr404(req, res, user);
    if (!post) return;
    if (!canEditPost(post, user))
      return res.status(403).json({ message: "You can't edit this post" });
    const fields = postFields(req.body);
    const problem = checkPost(fields);
    if (problem) return res.status(400).json({ message: problem });
    res.json(await dao.updatePost(post._id, fields));
  };

  const viewPost = async (req, res) => {
    const user = currentUserOr401(req, res);
    if (!user) return;
    const post = await visiblePostOr404(req, res, user);
    if (!post) return;
    res.json(await dao.viewPost(post._id, user._id));
  };

  // the post goes with its answers and followups
  const deletePost = async (req, res) => {
    const user = currentUserOr401(req, res);
    if (!user) return;
    const post = await visiblePostOr404(req, res, user);
    if (!post) return;
    if (!canEditPost(post, user))
      return res.status(403).json({ message: "You can't delete this post" });
    await answersDao.deleteAnswersForPost(post._id);
    await followupsDao.deleteFollowupsForPost(post._id);
    await dao.deletePost(post._id);
    res.sendStatus(200);
  };

  app.get("/api/courses/:courseId/pazza/posts", findPostsForCourse);
  app.post("/api/courses/:courseId/pazza/posts", createPost);
  app.put("/api/pazza/posts/:postId", updatePost);
  app.put("/api/pazza/posts/:postId/view", viewPost);
  app.delete("/api/pazza/posts/:postId", deletePost);
}
