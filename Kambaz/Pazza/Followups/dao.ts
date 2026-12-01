import { v4 as uuidv4 } from "uuid";
import model from "./model";
import { now } from "../access";

export default function FollowupsDao() {
  const findFollowupsForPosts = (postIds) =>
    model.find({ post: { $in: postIds } });

  const findFollowupById = (followupId) => model.findById(followupId);

  const createFollowup = (followup) => {
    const time = now();
    return model.create({
      ...followup,
      _id: uuidv4(),
      resolved: false,
      createdAt: time,
      updatedAt: time,
    });
  };

  async function updateContent(followupId, content) {
    await model.updateOne(
      { _id: followupId },
      { $set: { content, updatedAt: now() } },
    );
    return model.findById(followupId);
  }

  // resolving isn't an edit, so updatedAt stays
  async function setResolved(followupId, resolved) {
    await model.updateOne({ _id: followupId }, { $set: { resolved } });
    return model.findById(followupId);
  }

  // a followup takes every reply under it, however deep
  async function deleteFollowup(followupId) {
    const ids = [followupId];
    let level = [followupId];
    while (level.length > 0) {
      const children = await model.find({ parent: { $in: level } }, { _id: 1 });
      level = children.map((c) => c._id);
      ids.push(...level);
    }
    return model.deleteMany({ _id: { $in: ids } });
  }

  const deleteFollowupsForPost = (postId) => model.deleteMany({ post: postId });

  return {
    findFollowupsForPosts,
    findFollowupById,
    createFollowup,
    updateContent,
    setResolved,
    deleteFollowup,
    deleteFollowupsForPost,
  };
}
