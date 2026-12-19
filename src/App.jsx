import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import LiquidCursor from './components/motion/LiquidCursor';

import Home from './pages/Home';
import PostReader from './pages/PostReader';
import TagBrowser from './pages/TagBrowser';
import Search from './pages/Search';
import Login from './pages/Login';
import Register from './pages/Register';
import CreatePost from './pages/CreatePost';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/post/:slug" element={<PostReader />} />
        <Route path="/tag/:tag" element={<TagBrowser />} />
        <Route path="/search" element={<Search />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/create-post" element={<CreatePost />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin" element={<AdminPanel />} />
      </Routes>
    </AnimatePresence>
  );
};

const AppShell = () => {
  const { theme } = useTheme();

  return (
    <Router>
      <LiquidCursor />
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1 pb-12">
          <AnimatedRoutes />
        </main>
        <Footer />
      </div>
      <Toaster
        theme={theme}
        position="bottom-right"
        richColors
        toastOptions={{
          style: {
            borderRadius: '1rem',
            border: '1px solid var(--border-hairline)',
          },
        }}
      />
    </Router>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
