import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function AssignmentsDao() {
  const findAssignmentsForCourse = (courseId) => model.find({ course: courseId });

  const createAssignment = (assignment) =>
    model.create({ ...assignment, _id: uuidv4() });

  const updateAssignment = async (assignmentId, updates) => {
    await model.updateOne({ _id: assignmentId }, { $set: updates });
    return model.findById(assignmentId);
  };

  const deleteAssignment = (assignmentId) =>
    model.deleteOne({ _id: assignmentId });

  return {
    findAssignmentsForCourse,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  };
}
