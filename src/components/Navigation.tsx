// src/components/Navigation.tsx
import { Link } from "@tanstack/react-router";
import { useAuthStore } from "../store/authStore";
import { useState } from "react";

function Navigation() {
  const { isLoggedIn, logout } = useAuthStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="flex items-center justify-between bg-gradient-to-r from-gray-800 to-gray-900 px-6 py-3 shadow-lg">
      <div className="flex items-center justify-between w-full lg:w-auto">
        <Link
          to="/"
          className="text-white text-xl font-bold hover:text-gray-300 transition-colors duration-200"
          activeProps={{
            className: "text-gray-300 border-b-2 border-gray-300",
          }}
        >
          Weight Tracker
        </Link>
        <button
          className="lg:hidden text-white focus:outline-none"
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
              className="text-white text-lg font-medium hover:text-gray-300 transition-colors duration-200 py-2 lg:py-0"
              activeProps={{
                className: "text-gray-300 border-b-2 border-gray-300",
              }}
            >
              Weight
            </Link>
            <Link
              to="/weights"
              className="text-white text-lg font-medium hover:text-gray-300 transition-colors duration-200 py-2 lg:py-0"
              activeProps={{
                className: "text-gray-300 border-b-2 border-gray-300",
              }}
            >
              Weights
            </Link>
            <Link
              to="/weight-chart"
              className="text-white text-lg font-medium hover:text-gray-300 transition-colors duration-200 py-2 lg:py-0"
              activeProps={{
                className: "text-gray-300 border-b-2 border-gray-300",
              }}
            >
              Weight Chart
            </Link>
            <Link
              to="/weight-goal"
              className="text-white text-lg font-medium hover:text-gray-300 transition-colors duration-200 py-2 lg:py-0"
              activeProps={{
                className: "text-gray-300 border-b-2 border-gray-300",
              }}
            >
              Weight Goal
            </Link>
          </>
        ) : (
          <>
            <span className="text-gray-400 text-lg font-medium cursor-not-allowed py-2 lg:py-0">
              Weight
            </span>
            <span className="text-gray-400 text-lg font-medium cursor-not-allowed py-2 lg:py-0">
              Weights
            </span>
            <span className="text-gray-400 text-lg font-medium cursor-not-allowed py-2 lg:py-0">
              Weight Chart
            </span>
            <span className="text-gray-400 text-lg font-medium cursor-not-allowed py-2 lg:py-0">
              Weight Goal
            </span>
          </>
        )}
        {isLoggedIn && (
          <button
            onClick={logout}
            className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-full hover:bg-blue-700 transition-all duration-200 mt-4 lg:mt-0"
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}

export default Navigation;
