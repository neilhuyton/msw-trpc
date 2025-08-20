// src/main.tsx
import ReactDOM from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { router } from './router';
import './App.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <ChakraProvider value={defaultSystem}>
    <RouterProvider router={router} />
  </ChakraProvider>
);