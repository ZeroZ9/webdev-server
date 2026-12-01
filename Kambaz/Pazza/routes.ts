import FolderRoutes from "./Folders/routes";
import PostRoutes from "./Posts/routes";
import AnswerRoutes from "./Answers/routes";
import FollowupRoutes from "./Followups/routes";

// every pazza route in one call for index.ts
export default function PazzaRoutes(app) {
  FolderRoutes(app);
  PostRoutes(app);
  AnswerRoutes(app);
  FollowupRoutes(app);
}
