import React, { useEffect, useState } from "react";

// Main App component - manages task list and user interactions
function App() {
  // State: List of all tasks from backend
  const [tasks, setTasks] = useState([]);
  // State: Input value for creating new task
  const [newTask, setNewTask] = useState("");
  // State: ID of task currently being edited (null if none)
  const [editId, setEditId] = useState(null);
  // State: Input value when editing a task name
  const [editName, setEditName] = useState("");

  // useEffect runs once when component mounts (empty dependency array [])
  // This loads all tasks from backend when app first opens
  useEffect(() => {
    fetchTasks();
  }, []);

  // Fetch all tasks from backend API
  // GET request to http://localhost:8080/tasks
  const fetchTasks = () => {
    fetch("http://localhost:8080/tasks")
      .then((res) => res.json())  // Parse JSON response
      .then((data) => setTasks(data)); // Update state with tasks
  };

  // Create a new task
  // POST request to http://localhost:8080/tasks
  const addTask = () => {
    if (!newTask.trim()) return; // Don't add empty tasks
    fetch("http://localhost:8080/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" }, // Tell server we're sending JSON
      body: JSON.stringify({ name: newTask, completed: false }), // Convert object to JSON string
    })
      .then((res) => res.json())
      .then(() => {
        setNewTask("");   // Clear input field
        fetchTasks();     // Refresh task list from backend
      });
  };

  // Delete a task by ID
  // DELETE request to http://localhost:8080/tasks/:id
  const deleteTask = (id) => {
    fetch(`http://localhost:8080/tasks/${id}`, { method: "DELETE" })
      .then(() => fetchTasks()); // Refresh task list after deletion
  };

  // Toggle task completion status (checked/unchecked)
  // PUT request to http://localhost:8080/tasks/:id
  const toggleComplete = (task) => {
    fetch(`http://localhost:8080/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...task, completed: !task.completed }), // Flip completed boolean
    }).then(() => fetchTasks()); // Refresh task list
  };

  // Update task name (when user clicks Save after editing)
  // PUT request to http://localhost:8080/tasks/:id
  const updateTask = (id) => {
    if (!editName.trim()) return; // Don't save empty names
    const task = tasks.find((t) => t.id === id); // Find current task
    fetch(`http://localhost:8080/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...task, name: editName }), // Update only the name
    }).then(() => {
      setEditId(null);   // Exit edit mode
      setEditName("");   // Clear edit input
      fetchTasks();      // Refresh task list
    });
  };

  // Render UI
  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h1>Task Manager</h1>
      {/* Input section for creating new tasks */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)} // Update state as user types
          onKeyPress={(e) => e.key === "Enter" && addTask()} // Allow Enter key to add task
          placeholder="Add new task"
          style={{ padding: "8px", width: "70%" }}
        />
        <button onClick={addTask} style={{ padding: "8px 16px", marginLeft: "10px" }}>
          Add
        </button>
      </div>
      {/* List of all tasks */}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {/* Loop through tasks array and render each task */}
        {tasks.map((task) => (
          <li
            key={task.id} // Unique key for React rendering
            style={{
              padding: "10px",
              marginBottom: "10px",
              border: "1px solid #ddd",
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {/* Show edit mode if this task is being edited */}
            {editId === task.id ? (
              <>
                {/* Edit mode: Show input and Save/Cancel buttons */}
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)} // Update edit input
                  style={{ padding: "5px", flex: 1 }}
                />
                <button onClick={() => updateTask(task.id)} style={{ marginLeft: "10px" }}>
                  Save
                </button>
                <button onClick={() => setEditId(null)} style={{ marginLeft: "5px" }}>
                  Cancel
                </button>
              </>
            ) : (
              <>
                {/* Normal mode: Show checkbox, task name, and action buttons */}
                <div style={{ display: "flex", alignItems: "center", flex: 1 }}>
                  {/* Checkbox to toggle completion */}
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleComplete(task)} // Toggle on click
                    style={{ marginRight: "10px" }}
                  />
                  {/* Task name with strikethrough if completed */}
                  <span
                    style={{
                      textDecoration: task.completed ? "line-through" : "none",
                      color: task.completed ? "#888" : "#000",
                    }}
                  >
                    {task.name}
                  </span>
                </div>
                {/* Edit button - enters edit mode */}
                <button
                  onClick={() => {
                    setEditId(task.id);      // Set this task as being edited
                    setEditName(task.name);  // Pre-fill input with current name
                  }}
                  style={{ marginLeft: "10px" }}
                >
                  Edit
                </button>
                {/* Delete button */}
                <button onClick={() => deleteTask(task.id)} style={{ marginLeft: "5px" }}>
                  Delete
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
