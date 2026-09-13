import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AppLayout } from './components/layout/AppLayout';

// Pages
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Today } from './pages/Today';
import { Routine } from './pages/Routine';
import { Tasks } from './pages/Tasks';
import { Habits } from './pages/Habits';
import { Goals } from './pages/Goals';
import { LeetCode } from './pages/LeetCode';
import { Development } from './pages/Development';
import { Subjects } from './pages/Subjects';
import { Skills } from './pages/Skills';
import { Focus } from './pages/Focus';
import { CalendarPage } from './pages/Calendar';
import { Analytics } from './pages/Analytics';
import { Reports } from './pages/Reports';
import { History } from './pages/History';
import { Notes } from './pages/Notes';
import { Settings } from './pages/Settings';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 30, // 30 seconds
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected App Routes */}
              <Route path="/" element={<AppLayout />}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="today" element={<Today />} />
                <Route path="routine" element={<Routine />} />
                <Route path="tasks" element={<Tasks />} />
                <Route path="habits" element={<Habits />} />
                <Route path="goals" element={<Goals />} />
                <Route path="leetcode" element={<LeetCode />} />
                <Route path="development" element={<Development />} />
                <Route path="subjects" element={<Subjects />} />
                <Route path="skills" element={<Skills />} />
                <Route path="focus" element={<Focus />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="reports" element={<Reports />} />
                <Route path="history" element={<History />} />
                <Route path="notes" element={<Notes />} />
                <Route path="settings" element={<Settings />} />
              </Route>

              {/* Catch-all 404 */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;