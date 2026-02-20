package main

import (
	"encoding/json" // For converting Go structs to/from JSON
	"log"           // For logging server messages
	"net/http"      // For creating HTTP server and handling requests
	"strconv"       // For converting strings to integers
	"strings"       // For string manipulation
)

// Task represents a single task item
// The json tags tell Go how to convert this struct to/from JSON
type Task struct {
	ID        int    `json:"id"`        // Unique identifier
	Name      string `json:"name"`      // Task description
	Completed bool   `json:"completed"` // Completion status
}

// In-memory storage for tasks (resets when server restarts)
var tasks = []Task{
	{ID: 1, Name: "Learn Go", Completed: false},
	{ID: 2, Name: "Build API", Completed: false},
}
// Counter for generating unique task IDs
var nextID = 3

// enableCORS adds headers to allow frontend (running on different port) to access this API
// Without CORS, browsers block requests from localhost:3000 to localhost:8080
func enableCORS(w http.ResponseWriter) {
	w.Header().Set("Access-Control-Allow-Origin", "*")                                // Allow any origin
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS") // Allow these HTTP methods
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")                   // Allow Content-Type header
}

// tasksHandler handles requests to /tasks endpoint
// GET: Returns all tasks | POST: Creates a new task
func tasksHandler(w http.ResponseWriter, r *http.Request) {
	enableCORS(w) // Enable cross-origin requests
	// Handle preflight OPTIONS request (browser sends this before actual request)
	if r.Method == "OPTIONS" {
		return
	}

	w.Header().Set("Content-Type", "application/json") // Tell client we're sending JSON

	switch r.Method {
	case "GET":
		// Return all tasks as JSON array
		json.NewEncoder(w).Encode(tasks)
	case "POST":
		// Create new task
		var task Task
		json.NewDecoder(r.Body).Decode(&task) // Parse JSON from request body
		task.ID = nextID                       // Assign unique ID
		nextID++                               // Increment for next task
		tasks = append(tasks, task)            // Add to tasks slice
		json.NewEncoder(w).Encode(task)        // Return created task
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

// taskHandler handles requests to /tasks/:id endpoint
// PUT: Updates a task | DELETE: Removes a task
func taskHandler(w http.ResponseWriter, r *http.Request) {
	enableCORS(w) // Enable cross-origin requests
	// Handle preflight OPTIONS request
	if r.Method == "OPTIONS" {
		return
	}

	w.Header().Set("Content-Type", "application/json")
	// Extract task ID from URL path (e.g., /tasks/3 -> 3)
	id, _ := strconv.Atoi(strings.TrimPrefix(r.URL.Path, "/tasks/"))

	switch r.Method {
	case "PUT":
		// Update existing task
		var updatedTask Task
		json.NewDecoder(r.Body).Decode(&updatedTask) // Parse JSON from request
		// Find task by ID and update it
		for i, task := range tasks {
			if task.ID == id {
				tasks[i].Name = updatedTask.Name           // Update name
				tasks[i].Completed = updatedTask.Completed // Update completion status
				json.NewEncoder(w).Encode(tasks[i])        // Return updated task
				return
			}
		}
		http.Error(w, "Task not found", http.StatusNotFound)
	case "DELETE":
		// Remove task from list
		for i, task := range tasks {
			if task.ID == id {
				// Remove element by combining slices before and after it
				tasks = append(tasks[:i], tasks[i+1:]...)
				w.WriteHeader(http.StatusNoContent) // 204 No Content response
				return
			}
		}
		http.Error(w, "Task not found", http.StatusNotFound)
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

// main starts the HTTP server and registers route handlers
func main() {
	// Register handlers for different URL patterns
	http.HandleFunc("/tasks", tasksHandler)   // Handles /tasks (list & create)
	http.HandleFunc("/tasks/", taskHandler)   // Handles /tasks/:id (update & delete)

	log.Println("Server running on :8080")
	// Start server on port 8080 (blocks until error or shutdown)
	log.Fatal(http.ListenAndServe(":8080", nil))
}
