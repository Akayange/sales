import { useEffect, useState } from "react";
import axios from "axios";

const StatCard = ({ label, value, bg, icon }) => (
  <div className={`${bg} rounded-xl p-5 text-white flex items-center gap-4 shadow`}>
    <div className="text-4xl">{icon}</div>
    <div>
      <p className="text-sm opacity-80">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  </div>
);

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    axios.get("http://localhost:5000/api/dashboard").then((r) => setData(r.data));
  }, []);

  if (!data) return <p className="text-gray-400">Loading dashboard...</p>;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Customers" value={data.totalCustomers} bg="bg-blue-600" icon="👥" />
        <StatCard label="Total Products" value={data.totalProducts} bg="bg-green-600" icon="📦" />
        <StatCard label="Total Sales" value={data.totalSales} bg="bg-purple-600" icon="🧾" />
        <StatCard label="Total Revenue" value={`${Number(data.totalRevenue).toLocaleString()} RWF`} bg="bg-orange-500" icon="💰" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-bold text-gray-700 mb-4">🏆 Top Products by Revenue</h2>
          {data.topProducts.length === 0 ? (
            <p className="text-gray-400 text-sm">No data yet</p>
          ) : (
            <div className="flex flex-col gap-3">
              {data.topProducts.map((p, i) => {
                const max = data.topProducts[0].revenue;
                const pct = Math.round((p.revenue / max) * 100);
                return (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700 font-medium">{p.productName}</span>
                      <span className="text-gray-500">{Number(p.revenue).toLocaleString()} RWF</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Sales (last 7 days) */}
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-bold text-gray-700 mb-4">📅 Sales — Last 7 Days</h2>
          {data.recentSales.length === 0 ? (
            <p className="text-gray-400 text-sm">No sales in the last 7 days</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-2">Date</th>
                  <th className="pb-2 text-right">Total (RWF)</th>
                </tr>
              </thead>
              <tbody>
                {data.recentSales.map((s, i) => (
                  <tr key={i} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-2">{s.salesDate?.slice(0, 10)}</td>
                    <td className="py-2 text-right font-medium text-green-600">
                      {Number(s.total).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Monthly Revenue Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-5 text-white shadow flex items-center justify-between">
        <div>
          <p className="text-sm opacity-80">This Month's Revenue</p>
          <p className="text-3xl font-bold">{Number(data.monthlyRevenue).toLocaleString()} RWF</p>
        </div>
        <div className="text-5xl">📊</div>
      </div>
    </div>
  );
}
