// who can do what in pazza, same rules as the client but enforced here

const INSTRUCTOR_ROLES = ["FACULTY", "TA", "ADMIN"];
export const INSTRUCTORS = "INSTRUCTORS";

export const isInstructor = (user) =>
  !!user && INSTRUCTOR_ROLES.includes(user.role);

// the signed in user, or a 401 and null
export function currentUserOr401(req, res) {
  const user = req.session["currentUser"];
  if (!user) {
    res.status(401).json({ message: "Please sign in" });
    return null;
  }
  return user;
}

// everyone sees class posts; individual ones only the author, the people picked,
// and instructors when INSTRUCTORS was picked
export function canSeePost(post, user) {
  if (post.visibility === "CLASS") return true;
  if (!user) return false;
  return (
    post.author === user._id ||
    post.visibleTo.includes(user._id) ||
    (post.visibleTo.includes(INSTRUCTORS) && isInstructor(user))
  );
}

export const canEditPost = (post, user) =>
  !!user && (post.author === user._id || isInstructor(user));

export const answerRoleFor = (user) =>
  isInstructor(user) ? "INSTRUCTOR" : "STUDENT";

// your group edits its answer, instructors can also fix the students' one
export const canEditAnswer = (answer, user) =>
  !!user && (answerRoleFor(user) === answer.role || isInstructor(user));

export const canEditFollowup = (followup, user) =>
  !!user && (followup.author === user._id || isInstructor(user));

export const canResolve = (discussion, post, user) =>
  !!user &&
  (post.author === user._id ||
    discussion.author === user._id ||
    isInstructor(user));

export const now = () => new Date().toISOString();
