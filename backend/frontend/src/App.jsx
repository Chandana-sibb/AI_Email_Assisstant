import React from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import EmailList from "./components/EmailList";
import Analytics from "./components/Analytics";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <main className="max-w-6xl mx-auto p-4">
        <Routes>
          <Route path="/" element={<EmailList />} />
          <Route path="/analytics" element={<Analytics />} />
        </Routes>
      </main>
      <footer className="text-center text-sm text-gray-500 py-6">
        AI Email Assistant • Frontend
      </footer>
    </div>
  );
}
