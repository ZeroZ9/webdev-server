import FollowupsDao from "./dao";
import PostsDao from "../Posts/dao";
import {
  canEditFollowup,
  canResolve,
  canSeePost,
  currentUserOr401,
} from "../access";

const isEmpty = (html) => !(html ?? "").replace(/<[^>]+>/g, "").trim();

export default function FollowupRoutes(app) {
  const dao = FollowupsDao();
  const postsDao = PostsDao();

  // the followup and its post if you can see the post, otherwise 404
  const visibleFollowupOr404 = async (req, res, user) => {
    const followup = await dao.findFollowupById(req.params.followupId);
    const post = followup && (await postsDao.findPostById(followup.post));
    if (!followup || !post || !canSeePost(post, user)) {
      res.status(404).json({ message: "Followup not found" });
      return {};
    }
    return { followup, post };
  };

  const findFollowupsForCourse = async (req, res) => {
    const user = currentUserOr401(req, res);
    if (!user) return;
    const posts = await postsDao.findVisiblePosts(req.params.courseId, user);
    res.json(await dao.findFollowupsForPosts(posts.map((p) => p._id)));
  };

  // body: { content, parent }, parent null starts a discussion
  const createFollowup = async (req, res) => {
    const user = currentUserOr401(req, res);
    if (!user) return;
    const post = await postsDao.findPostById(req.params.postId);
    if (!post || !canSeePost(post, user))
      return res.status(404).json({ message: "Post not found" });
    if (isEmpty(req.body.content))
      return res.status(400).json({ message: "Followup can't be empty" });
    const parentId = req.body.parent ?? null;
    if (parentId) {
      // replies only go one level deep, under a discussion of the same post
      const parent = await dao.findFollowupById(parentId);
      if (!parent || parent.post !== post._id || parent.parent !== null)
        return res.status(400).json({ message: "Can't reply to that" });
    }
    const followup = await dao.createFollowup({
      post: post._id,
      parent: parentId,
      author: user._id,
      content: req.body.content,
    });
    res.json(followup);
  };

  // body: { content } to edit, or { resolved } to flip a discussion
  const updateFollowup = async (req, res) => {
    const user = currentUserOr401(req, res);
    if (!user) return;
    const { followup, post } = await visibleFollowupOr404(req, res, user);
    if (!followup) return;

    if (typeof req.body.resolved === "boolean") {
      if (followup.parent !== null)
        return res
          .status(400)
          .json({ message: "Only discussions can be resolved" });
      if (!canResolve(followup, post, user))
        return res.status(403).json({ message: "You can't resolve this" });
      return res.json(await dao.setResolved(followup._id, req.body.resolved));
    }

    if (!canEditFollowup(followup, user))
      return res.status(403).json({ message: "You can't edit this" });
    if (isEmpty(req.body.content))
      return res.status(400).json({ message: "Followup can't be empty" });
    res.json(await dao.updateContent(followup._id, req.body.content));
  };

  const deleteFollowup = async (req, res) => {
    const user = currentUserOr401(req, res);
    if (!user) return;
    const { followup } = await visibleFollowupOr404(req, res, user);
    if (!followup) return;
    if (!canEditFollowup(followup, user))
      return res.status(403).json({ message: "You can't delete this" });
    await dao.deleteFollowup(followup._id);
    res.sendStatus(200);
  };

  app.get("/api/courses/:courseId/pazza/followups", findFollowupsForCourse);
  app.post("/api/pazza/posts/:postId/followups", createFollowup);
  app.put("/api/pazza/followups/:followupId", updateFollowup);
  app.delete("/api/pazza/followups/:followupId", deleteFollowup);
}
