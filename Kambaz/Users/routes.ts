import UsersDao from "./dao";
export default function UserRoutes(app) {
  const dao = UsersDao();

  // SIGN IN
  const signin = async (req, res) => {
    const { username, password } = req.body;
    const currentUser = await dao.findUserByCredentials(username, password);
    if (currentUser) {
      req.session["currentUser"] = currentUser;
      res.json(currentUser);
    } else {
      res.status(401).json({ message: "Unable to login. Try again later." });
    }
  };

  // SIGN UP
  const signup = async (req, res) => {
    const user = await dao.findUserByUsername(req.body.username);
    if (user) {
      res.status(400).json({ message: "Username already in use" });
      return;
    }
    const created = await dao.createUser(req.body);
    const currentUser = created.toObject();
    delete currentUser.password;
    req.session["currentUser"] = currentUser;
    res.json(currentUser);
  };

  // PROFILE (reads the session only, no database call)
  const profile = (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    res.json(currentUser);
  };

  // SIGN OUT (session only)
  const signout = (req, res) => {
    req.session.destroy();
    res.sendStatus(200);
  };

  // UPDATE USER
  const updateUser = async (req, res) => {
    const { userId } = req.params;
    const userUpdates = req.body;
    await dao.updateUser(userId, userUpdates);
    const currentUser = req.session["currentUser"];
    if (currentUser && currentUser._id === userId) {
      req.session["currentUser"] = { ...currentUser, ...userUpdates };
    }
    res.json(currentUser);
  };

  const findAllUsers = async (req, res) => {
    const { role, name } = req.query;
    if (role) {
      const users = await dao.findUsersByRole(role);
      res.json(users);
      return;
    }
    if (name) {
      const users = await dao.findUsersByPartialName(name);
      res.json(users);
      return;
    }
    const users = await dao.findAllUsers();
    res.json(users);
  };

  const findUserById = async (req, res) => {
    const user = await dao.findUserById(req.params.userId);
    res.json(user);
  };

  // /profile must come before /:userId, or ":userId" would match the word "profile"
  app.get("/api/users/profile", profile);
  app.delete("/api/users/:userId", async (req, res) => {
    const status = await dao.deleteUser(req.params.userId);
    res.json(status);
  });
  app.get("/api/users/:userId", findUserById);

  app.get("/api/users", findAllUsers);

  // CREATE USER (from the Users admin page). Unlike signup, it does not sign in as the new user.
  const createUser = async (req, res) => {
    const created = await dao.createUser(req.body);
    const user = created.toObject();
    delete user.password; // never send passwords back
    res.json(user);
  };
  app.post("/api/users", createUser);

  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.put("/api/users/:userId", updateUser);
}
