import { v4 as uuidv4 } from "uuid";
import model from "./model";
import { canSeePost, now } from "../access";

export default function PostsDao() {
  const findPostById = (postId) => model.findById(postId);

  // only the posts this user is allowed to see
  async function findVisiblePosts(courseId, user) {
    const posts = await model.find({ course: courseId });
    return posts.filter((p) => canSeePost(p, user));
  }

  const createPost = (post) => {
    const time = now();
    return model.create({
      ...post,
      _id: uuidv4(),
      viewedBy: [],
      createdAt: time,
      updatedAt: time,
    });
  };

  async function updatePost(postId, updates) {
    await model.updateOne(
      { _id: postId },
      { $set: { ...updates, updatedAt: now() } },
      { runValidators: true },
    );
    return model.findById(postId);
  }

  // $addToSet only adds you once, and a view isn't an edit so updatedAt stays
  async function viewPost(postId, userId) {
    await model.updateOne(
      { _id: postId },
      { $addToSet: { viewedBy: userId } },
    );
    return model.findById(postId);
  }

  const deletePost = (postId) => model.deleteOne({ _id: postId });

  const removeFolders = (courseId, folderIds) =>
    model.updateMany(
      { course: courseId },
      { $pull: { folders: { $in: folderIds } } },
    );

  return {
    findPostById,
    findVisiblePosts,
    createPost,
    updatePost,
    viewPost,
    deletePost,
    removeFolders,
  };
}
