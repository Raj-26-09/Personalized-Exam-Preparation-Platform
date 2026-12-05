import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { StudentProvider } from './context/StudentContext';
import { PaletteProvider } from './context/PaletteContext';
import SmoothScrollProvider from './components/common/SmoothScrollProvider';
import router from './routes/router';
import './styles/index.css';

export default function App() {
  return (
    <PaletteProvider>
      <StudentProvider>
        <SmoothScrollProvider>
          <RouterProvider router={router} />
        </SmoothScrollProvider>
      </StudentProvider>
    </PaletteProvider>
  );
}
