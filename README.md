# React-Go Task Manager

A full-stack task management application with Go backend and React frontend.

## Features
- ✅ Create tasks
- ✅ Read/List tasks
- ✅ Update tasks (edit name, toggle completion)
- ✅ Delete tasks
- ✅ Real-time UI updates

## Tech Stack
- **Backend**: Go (net/http)
- **Frontend**: React 19
- **API**: RESTful with CORS enabled

## Running the Application

### Backend
```bash
cd backend
go run main.go
```
Server runs on http://localhost:8080

### Frontend
```bash
cd frontend
npm install
npm start
```
App runs on http://localhost:3000

## API Endpoints
- `GET /tasks` - Get all tasks
- `POST /tasks` - Create a task
- `PUT /tasks/:id` - Update a task
- `DELETE /tasks/:id` - Delete a task
