import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { AuthProvider } from '@/auth/AuthProvider';
import { AppErrorBoundary } from '@/components/layout/Layouts';
import { ToastProvider } from '@/components/ui/Overlay';
import { MotionProvider } from '@/motion/MotionProvider';
import { ThemeProvider } from '@/theme/ThemeProvider';
import { router } from './router';
import './styles/index.css';

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root is missing from index.html');

createRoot(root).render(
  <StrictMode>
    <AppErrorBoundary>
      <MotionProvider>
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              <RouterProvider router={router} />
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </MotionProvider>
    </AppErrorBoundary>
  </StrictMode>,
);