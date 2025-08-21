// src/components/Navigation.tsx
import { Link } from "@tanstack/react-router";
import { useAuthStore } from "../store/authStore";
import { useState, useEffect } from "react";

function Navigation() {
  const { isLoggedIn, logout } = useAuthStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
 const [theme, setTheme] = useState(() => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) return savedTheme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
});

  // Apply theme on mount
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, []); // Run once on mount

  // Function to toggle theme
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
    localStorage.setItem('theme', newTheme); // Save to localStorage
  };

  return (
    <nav className="flex items-center justify-between bg-primary dark:bg-primary px-6 py-3 shadow-lg">
      <div className="flex items-center justify-between w-full lg:w-auto">
        <Link
          to="/"
          className="text-primary-foreground text-xl font-bold hover:text-secondary-foreground transition-colors duration-200"
          activeProps={{
            className: "text-secondary-foreground border-b-2 border-secondary-foreground",
          }}
        >
          Weight Tracker
        </Link>
        <button
          className="lg:hidden text-primary-foreground focus:outline-none"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d={
                isMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"
              }
            />
          </svg>
        </button>
      </div>
      <div
        className={`${
          isMenuOpen ? "flex" : "hidden"
        } lg:flex flex-col lg:flex-row lg:items-center lg:space-x-6 mt-4 lg:mt-0 w-full lg:w-auto`}
      >
        {isLoggedIn ? (
          <>
            <Link
              to="/weight"
              className="text-primary-foreground text-lg font-medium hover:text-secondary-foreground transition-colors duration-200 py-2 lg:py-0"
              activeProps={{
                className: "text-secondary-foreground border-b-2 border-secondary-foreground",
              }}
            >
              Weight
            </Link>
            <Link
              to="/weights"
              className="text-primary-foreground text-lg font-medium hover:text-secondary-foreground transition-colors duration-200 py-2 lg:py-0"
              activeProps={{
                className: "text-secondary-foreground border-b-2 border-secondary-foreground",
              }}
            >
              Weights
            </Link>
            <Link
              to="/weight-chart"
              className="text-primary-foreground text-lg font-medium hover:text-secondary-foreground transition-colors duration-200 py-2 lg:py-0"
              activeProps={{
                className: "text-secondary-foreground border-b-2 border-secondary-foreground",
              }}
            >
              Weight Chart
            </Link>
            <Link
              to="/weight-goal"
              className="text-primary-foreground text-lg font-medium hover:text-secondary-foreground transition-colors duration-200 py-2 lg:py-0"
              activeProps={{
                className: "text-secondary-foreground border-b-2 border-secondary-foreground",
              }}
            >
              Weight Goal
            </Link>
          </>
        ) : (
          <>
            <span className="text-muted-foreground text-lg font-medium cursor-not-allowed py-2 lg:py-0">
              Weight
            </span>
            <span className="text-muted-foreground text-lg font-medium cursor-not-allowed py-2 lg:py-0">
              Weights
            </span>
            <span className="text-muted-foreground text-lg font-medium cursor-not-allowed py-2 lg:py-0">
              Weight Chart
            </span>
            <span className="text-muted-foreground text-lg font-medium cursor-not-allowed py-2 lg:py-0">
              Weight Goal
            </span>
          </>
        )}
        {isLoggedIn && (
          <button
            onClick={logout}
            className="bg-primary text-primary-foreground font-semibold px-4 py-2 rounded-full hover:bg-primary-foreground hover:text-primary transition-all duration-200 mt-4 lg:mt-0"
          >
            Logout
          </button>
        )}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="bg-primary text-primary-foreground font-semibold px-4 py-2 rounded-full hover:bg-primary-foreground hover:text-primary hover:animate-pulse transition-all duration-200 mt-4 lg:mt-0"
        >
          {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
        </button>
      </div>
    </nav>
  );
}

export default Navigation;