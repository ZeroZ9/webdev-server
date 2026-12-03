import mongoose from "mongoose";
import TodoModel from "./model";

export default function Lab6(app) {
  // is mongoose connected, and was DATABASE_CONNECTION_STRING set
  const connectionStatus = (req, res) => {
    const configured = !!process.env.DATABASE_CONNECTION_STRING;
    const connected = mongoose.connection.readyState === 1;

    let note;
    if (connected && configured) note = "Connected using DATABASE_CONNECTION_STRING.";
    else if (connected) note = "DATABASE_CONNECTION_STRING is not set; using the local MongoDB.";
    else if (configured) note = "DATABASE_CONNECTION_STRING is set, but the server could not connect.";
    else note = "DATABASE_CONNECTION_STRING is not set.";

    res.json({
      mongo: connected,
      database: connected
        ? mongoose.connection.name
        : configured
          ? "not connected"
          : "not configured",
      note,
    });
  };

  // ?completed=true or false filters, otherwise every todo
  const findTodos = async (req, res) => {
    const { completed } = req.query;
    const filter =
      completed === undefined ? {} : { completed: completed === "true" };
    res.json(await TodoModel.find(filter));
  };

  const findTodoById = async (req, res) => {
    const todo = await TodoModel.findById(req.params.id).catch(() => null);
    if (!todo) return res.status(404).json({ message: "Todo not found" });
    res.json(todo);
  };

  const createTodo = async (req, res) => {
    const { title, description, completed } = req.body ?? {};
    res.json(await TodoModel.create({ title, description, completed }));
  };

  // only these fields can change, returns the updated todo
  const updateTodo = async (req, res) => {
    const updates = {};
    for (const key of ["title", "description", "completed"])
      if (req.body?.[key] !== undefined) updates[key] = req.body[key];
    const todo = await TodoModel.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true },
    ).catch(() => null);
    if (!todo) return res.status(404).json({ message: "Todo not found" });
    res.json(todo);
  };

  const deleteTodo = async (req, res) => {
    const todo = await TodoModel.findByIdAndDelete(req.params.id).catch(
      () => null,
    );
    if (!todo) return res.status(404).json({ message: "Todo not found" });
    res.json(todo);
  };

  app.get("/lab6/status", connectionStatus);
  app.get("/lab6/connection", connectionStatus);
  app.get("/lab6/todos", findTodos);
  app.get("/lab6/todos/:id", findTodoById);
  app.post("/lab6/todos", createTodo);
  app.put("/lab6/todos/:id", updateTodo);
  app.delete("/lab6/todos/:id", deleteTodo);
}
