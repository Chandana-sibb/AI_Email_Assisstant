import React, { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
} from "recharts";
import { Mail, CheckCircle, Clock, AlertTriangle, Smile, Meh, Frown, CalendarDays } from "lucide-react";

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://127.0.0.1:5000/analytics")
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="w-10 h-10 border-4 border-indigo-500 border-dashed rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!data) {
    return <p className="text-center text-red-500">Failed to load analytics</p>;
  }

  // Chart Data
  const statusData = [
    { name: "Resolved", value: data.resolved },
    { name: "Pending", value: data.pending },
    { name: "Urgent", value: data.urgent },
  ];

  const sentimentData = [
    { name: "Positive", value: data.sentiments.positive },
    { name: "Neutral", value: data.sentiments.neutral },
    { name: "Negative", value: data.sentiments.negative },
  ];

  const COLORS = ["#4ade80", "#facc15", "#f87171"];

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">📊 Email Analytics Dashboard</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white p-6 rounded-xl shadow-md flex flex-col items-center">
          <Mail size={32} className="mb-2" />
          <h3 className="text-3xl font-bold">{data.total}</h3>
          <p>Total Emails</p>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl shadow-md flex flex-col items-center">
          <CheckCircle size={32} className="mb-2" />
          <h3 className="text-3xl font-bold">{data.resolved}</h3>
          <p>Resolved</p>
        </div>
        <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-white p-6 rounded-xl shadow-md flex flex-col items-center">
          <Clock size={32} className="mb-2" />
          <h3 className="text-3xl font-bold">{data.pending}</h3>
          <p>Pending</p>
        </div>
        <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-xl shadow-md flex flex-col items-center">
          <AlertTriangle size={32} className="mb-2" />
          <h3 className="text-3xl font-bold">{data.urgent}</h3>
          <p>Urgent</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">📧 Email Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#6366f1" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Sentiment Analysis */}
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">😊 Sentiment Analysis</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={sentimentData}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
                fill="#8884d8"
                label
              >
                {sentimentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-around mt-4 text-sm text-gray-600">
            <div className="flex items-center gap-1"><Smile size={16} className="text-green-500" /> Positive</div>
            <div className="flex items-center gap-1"><Meh size={16} className="text-yellow-500" /> Neutral</div>
            <div className="flex items-center gap-1"><Frown size={16} className="text-red-500" /> Negative</div>
          </div>
        </div>
      </div>

      {/* Daily Trend */}
      {data.daily_trend && (
        <div className="bg-white p-6 rounded-xl shadow-md mt-10">
          <h3 className="text-lg font-semibold mb-4 text-gray-700 flex items-center gap-2">
            <CalendarDays size={18} className="text-indigo-500" /> Daily Email Volume
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.daily_trend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="emails" stroke="#6366f1" strokeWidth={3} dot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
