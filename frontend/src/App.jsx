import React, { useEffect, useState } from "react";
import "./App.css";
import sevenElevenLogo from "./assets/seven-eleven-logo.svg";

const API_URL = import.meta.env.VITE_API_URL || "/api/tasks/";

async function parseJsonResponse(response) {
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    throw new Error("The API did not return JSON. Check that Django is running and Vite was restarted.");
  }

  return response.json();
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchTasks() {
    try {
      setError("");
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Could not load tasks.");
      }

      const data = await parseJsonResponse(response);
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      return;
    }

    try {
      setError("");
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: trimmedTitle,
          is_completed: false,
        }),
      });

      if (!response.ok) {
        throw new Error("Could not add task.");
      }

      const newTask = await parseJsonResponse(response);
      setTasks((currentTasks) => [newTask, ...currentTasks]);
      setTitle("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="app-shell">
      <section className="task-panel" aria-labelledby="page-title">
        <div className="panel-heading">
          <div className="stripe-stack" aria-hidden="true">
            <span className="stripe orange"></span>
            <span className="stripe green"></span>
            <span className="stripe red"></span>
          </div>
          <img className="brand-logo" src={sevenElevenLogo} alt="7-Eleven" />
          <div className="stripe-stack" aria-hidden="true">
            <span className="stripe orange"></span>
            <span className="stripe green"></span>
            <span className="stripe red"></span>
          </div>
        </div>

        <div className="panel-title">
          <p className="eyebrow">Inventory Management</p>
          <h1 id="page-title">Tracker</h1>
        </div>

        <form className="task-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Enter a new task"
            aria-label="Task title"
          />
          <button type="submit">Add Task</button>
        </form>

        {error && <p className="error-message">{error}</p>}

        <div className="task-list" aria-live="polite">
          {isLoading ? (
            <p className="empty-state">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <p className="empty-state">No tasks yet.</p>
          ) : (
            tasks.map((task) => (
              <article className="task-item" key={task.id}>
                <span>{task.title}</span>
                <strong className={task.is_completed ? "status done" : "status pending"}>
                  {task.is_completed ? "Completed" : "Pending"}
                </strong>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}

export default App;
