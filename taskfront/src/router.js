// src/router.js
import React from 'react';
import { Routes, Route } from 'react-router-dom';

import TasksList from './pages/TaskList';
import TaskForm from './pages/TaskForm';
import TaskDetail from './pages/TaskDetails';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/tasks" element={<TasksList/>} />
      <Route path="/tasks/new" element={<TaskForm/>} />
      <Route path="/tasks/:id" element={<TaskDetail/>} />
      <Route path="/tasks/:id/edit" element={<TaskForm/>} />
      <Route path="/profile" element={<Profile/>} />
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      {/* <Route path="/" element={<div>Home</div>} /> */}
    </Routes>
  );
}
