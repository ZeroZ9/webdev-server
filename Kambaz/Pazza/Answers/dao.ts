import { v4 as uuidv4 } from "uuid";
import model from "./model";
import { now } from "../access";

export default function AnswersDao() {
  const findAnswersForPosts = (postIds) =>
    model.find({ post: { $in: postIds } });

  const findAnswerById = (answerId) => model.findById(answerId);

  const findAnswer = (postId, role) => model.findOne({ post: postId, role });

  const createAnswer = (answer) => {
    const time = now();
    return model.create({
      ...answer,
      _id: uuidv4(),
      createdAt: time,
      updatedAt: time,
    });
  };

  // shared answer, so the author becomes whoever edited it last
  async function updateAnswer(answerId, content, authorId) {
    await model.updateOne(
      { _id: answerId },
      { $set: { content, author: authorId, updatedAt: now() } },
    );
    return model.findById(answerId);
  }

  const deleteAnswer = (answerId) => model.deleteOne({ _id: answerId });

  const deleteAnswersForPost = (postId) => model.deleteMany({ post: postId });

  return {
    findAnswersForPosts,
    findAnswerById,
    findAnswer,
    createAnswer,
    updateAnswer,
    deleteAnswer,
    deleteAnswersForPost,
  };
}
