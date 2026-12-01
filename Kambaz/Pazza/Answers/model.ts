import mongoose from "mongoose";
import schema from "./schema";
const model = mongoose.model("PazzaAnswerModel", schema);
// drops the old unique post + role index from when there was one answer per role
model.syncIndexes().catch(() => {});
export default model;
