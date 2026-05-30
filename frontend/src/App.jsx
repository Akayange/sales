import { useState } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Customers from "./components/Customers";
import Products from "./components/Products";
import Sales from "./components/Sales";

import Report from "./components/Report";

const tabs = [
  { key: "dashboard", label: "🏠 Dashboard" },
  { key: "customers", label: "👥 Customers" },
  { key: "products", label: "📦 Products" },
  { key: "sales", label: "🧾 Sales" },
  { key: "report", label: "📋 Report" },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [active, setActive] = useState("dashboard");

  if (!user) return <Login onLogin={setUser} />;

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className="w-56 bg-gray-900 text-white flex flex-col">
        <div className="px-6 py-5 border-b border-gray-700">
          <h1 className="text-xl font-bold tracking-wide">SRMS</h1>
          <p className="text-xs text-gray-400 mt-1">Sales Record Management</p>
        </div>
        <nav className="flex flex-col gap-1 p-4 flex-1">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setActive(t.key)}
              className={`text-left px-4 py-2 rounded-lg transition font-medium ${active === t.key ? "bg-white text-gray-900" : "hover:bg-gray-700 text-gray-300"}`}>
              {t.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700">
          <p className="text-xs text-gray-400 mb-2">Logged in as <span className="text-white font-medium">{user}</span></p>
          <button onClick={() => setUser(null)}
            className="w-full text-sm bg-red-600 hover:bg-red-700 text-white py-1.5 rounded-lg">
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {active === "dashboard" && <Dashboard />}
        {active === "customers" && <Customers />}
        {active === "products" && <Products />}
        {active === "sales" && <Sales />}
        {active === "report" && <Report />}
      </main>
    </div>
  );
}
