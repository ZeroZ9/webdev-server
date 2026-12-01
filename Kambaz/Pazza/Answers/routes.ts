import AnswersDao from "./dao";
import PostsDao from "../Posts/dao";
import {
  answerRoleFor,
  canEditAnswer,
  canSeePost,
  currentUserOr401,
} from "../access";

const isEmpty = (html) => !(html ?? "").replace(/<[^>]+>/g, "").trim();

export default function AnswerRoutes(app) {
  const dao = AnswersDao();
  const postsDao = PostsDao();

  // the answer if you can see its post, otherwise 404
  const visibleAnswerOr404 = async (req, res, user) => {
    const answer = await dao.findAnswerById(req.params.answerId);
    const post = answer && (await postsDao.findPostById(answer.post));
    if (!answer || !post || !canSeePost(post, user)) {
      res.status(404).json({ message: "Answer not found" });
      return null;
    }
    return answer;
  };

  // answers of every post you can see in the course
  const findAnswersForCourse = async (req, res) => {
    const user = currentUserOr401(req, res);
    if (!user) return;
    const posts = await postsDao.findVisiblePosts(req.params.courseId, user);
    res.json(await dao.findAnswersForPosts(posts.map((p) => p._id)));
  };

  // you start your own group's answer, once per question
  const createAnswer = async (req, res) => {
    const user = currentUserOr401(req, res);
    if (!user) return;
    const post = await postsDao.findPostById(req.params.postId);
    if (!post || !canSeePost(post, user))
      return res.status(404).json({ message: "Post not found" });
    if (post.type !== "QUESTION")
      return res.status(400).json({ message: "Only questions get answers" });
    if (isEmpty(req.body.content))
      return res.status(400).json({ message: "Answer can't be empty" });
    const role = answerRoleFor(user);
    if (await dao.findAnswer(post._id, role))
      return res
        .status(409)
        .json({ message: "This answer was already started, edit it instead" });
    const answer = await dao.createAnswer({
      post: post._id,
      author: user._id,
      role,
      content: req.body.content,
    });
    res.json(answer);
  };

  const updateAnswer = async (req, res) => {
    const user = currentUserOr401(req, res);
    if (!user) return;
    const answer = await visibleAnswerOr404(req, res, user);
    if (!answer) return;
    if (!canEditAnswer(answer, user))
      return res.status(403).json({ message: "You can't edit this answer" });
    if (isEmpty(req.body.content))
      return res.status(400).json({ message: "Answer can't be empty" });
    res.json(await dao.updateAnswer(answer._id, req.body.content, user._id));
  };

  const deleteAnswer = async (req, res) => {
    const user = currentUserOr401(req, res);
    if (!user) return;
    const answer = await visibleAnswerOr404(req, res, user);
    if (!answer) return;
    if (!canEditAnswer(answer, user))
      return res.status(403).json({ message: "You can't delete this answer" });
    await dao.deleteAnswer(answer._id);
    res.sendStatus(200);
  };

  app.get("/api/courses/:courseId/pazza/answers", findAnswersForCourse);
  app.post("/api/pazza/posts/:postId/answers", createAnswer);
  app.put("/api/pazza/answers/:answerId", updateAnswer);
  app.delete("/api/pazza/answers/:answerId", deleteAnswer);
}
