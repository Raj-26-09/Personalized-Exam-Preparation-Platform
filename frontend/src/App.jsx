import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { StudentProvider } from './context/StudentContext';
import { ThemeProvider } from './context/ThemeContext';
import router from './routes/router';
import './styles/index.css';

export default function App() {
  return (
    <ThemeProvider>
      <StudentProvider>
        <RouterProvider router={router} />
      </StudentProvider>
    </ThemeProvider>
  );
}
