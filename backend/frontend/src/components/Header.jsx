import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Mail, BarChart2 } from "lucide-react";


export default function Header() {
  const location = useLocation();
  const [status, setStatus] = useState("Connecting...");

  // 🔄 Simulate real-time status updates
  useEffect(() => {
    const interval = setInterval(() => {
      const statuses = ["✅ Connected", "⏳ Fetching emails", "⚡ Idle"];
      setStatus(statuses[Math.floor(Math.random() * statuses.length)]);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // 🟢 Helper for status styling
  const getStatusClass = () => {
    if (status.includes("Connected")) return "bg-green-100 text-green-600 border border-green-300";
    if (status.includes("Fetching")) return "bg-yellow-100 text-yellow-600 border border-yellow-300";
    return "bg-gray-100 text-gray-600 border border-gray-300";
  };

  return (
    <header className="pc-header sticky top-0 z-50 shadow-md">
      {/* 🔥 Thin Gradient Bar */}
      <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 animate-[gradient_6s_linear_infinite]" />

      {/* Main Header Container */}
      <div className="relative bg-white/90 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center px-6 py-3 gap-4 md:gap-0">
          
          {/* 🔹 Logo + Title */}
          <div className="flex items-center gap-3">
            
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-gray-800">
                AI Email Assistant
              </h1>
              <p className="text-xs text-gray-500 italic">
                Automating support, the smart way 🚀
              </p>
            </div>
          </div>

          {/* 🔹 Navigation + Status */}
          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6">
            
            {/* Navigation */}
            <nav className="flex gap-3 md:gap-6 text-sm font-medium">
              <Link
                to="/"
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-all duration-300 ${
                  location.pathname === "/"
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Mail size={18} />
                Emails
              </Link>
              <Link
                to="/analytics"
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-all duration-300 ${
                  location.pathname === "/analytics"
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <BarChart2 size={18} />
                Analytics
              </Link>
            </nav>

            {/* Status Badge */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium shadow-sm ${getStatusClass()}`}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-current"></span>
              </span>
              {status}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
