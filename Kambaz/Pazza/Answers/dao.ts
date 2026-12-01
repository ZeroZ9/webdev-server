import { v4 as uuidv4 } from "uuid";
import model from "./model";
import { now } from "../access";

export default function AnswersDao() {
  const findAnswersForPosts = (postIds) =>
    model.find({ post: { $in: postIds } });

  const findAnswerById = (answerId) => model.findById(answerId);

  const createAnswer = (answer) => {
    const time = now();
    return model.create({
      ...answer,
      _id: uuidv4(),
      createdAt: time,
      updatedAt: time,
    });
  };

  // the author stays the author, even when an instructor edits it
  async function updateAnswer(answerId, content) {
    await model.updateOne(
      { _id: answerId },
      { $set: { content, updatedAt: now() } },
    );
    return model.findById(answerId);
  }

  const deleteAnswer = (answerId) => model.deleteOne({ _id: answerId });

  const deleteAnswersForPost = (postId) => model.deleteMany({ post: postId });

  return {
    findAnswersForPosts,
    findAnswerById,
    createAnswer,
    updateAnswer,
    deleteAnswer,
    deleteAnswersForPost,
  };
}
