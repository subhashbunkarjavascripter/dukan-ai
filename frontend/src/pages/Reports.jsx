import React, { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,Cell, } from "recharts";


const Reports = () => {
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    const s = await window.api.getReportSummary();
    const m = await window.api.getMonthlyReports();

    setSummary(s);
    setMonthly(m);
  };

  const Card = ({ title, value }) => {
  const formattedValue =
    typeof value === "number"
      ? `₹${Number(value).toFixed(2)}`
      : value;

  return (
    <div className="bg-white p-4 rounded shadow">
      <div className="text-gray-500 text-sm">{title}</div>
      <div className="text-2xl font-bold mt-1">
        {formattedValue}
      </div>
    </div>
  );
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white px-3 py-2 rounded shadow text-sm">
        <p className="font-semibold">{label}</p>
        <p>
          ₹{Number(payload[0].value).toFixed(2)}
        </p>
      </div>
    );
  }
  return null;
};

const COLORS = [
  "#2563EB", // blue
  "#16A34A", // green
  "#F59E0B", // yellow
  "#DC2626", // red
  "#7C3AED", // purple
  "#0EA5E9", // sky
  "#22C55E", // emerald
  "#F97316", // orange
  "#E11D48", // rose
  "#14B8A6", // teal
  "#A855F7", // violet
  "#84CC16", // lime
];



  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Reports</h2>

      


      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-4 gap-4">
          <Card title="Total Invoices" value={summary.totalInvoices} />
          <Card title="Subtotal" value={summary.totalSubtotal} />
          <Card title="GST" value={summary.totalGST} />
          <Card title="Total Sales" value={summary.totalSales} />

        </div>
      )}

      {/* Monthly Table */}
      <div className="bg-white p-4 rounded shadow">
        <h3 className="font-semibold mb-3">Month-wise Sales</h3>

        <table className="w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-2">Month</th>
              <th className="border p-2">Invoices</th>
              <th className="border p-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {monthly.map((m, i) => (
              <tr key={i}>
                <td className="border p-2">{m.month}</td>
                <td className="border p-2">{m.invoices}</td>
                <td className="border p-2">₹{Number(m.total).toFixed(2)}</td>
              </tr>
            ))}

           {monthly.length > 0 && (
  <Bar dataKey="total" radius={[6, 6, 0, 0]}>
    {monthly.map((_, index) => (
      <Cell key={index} fill={COLORS[index % COLORS.length]} />
    ))}
  </Bar>
)}

          </tbody>
        </table>
      </div>

    <div className="bg-white p-4 rounded shadow">
  <h3 className="font-semibold mb-3">Monthly Sales</h3>

  <ResponsiveContainer width="100%" height={280}>
  <BarChart data={monthly}>
    <XAxis
      dataKey="month"
      tick={{ fill: "#64748b", fontSize: 12 }}
    />
    <YAxis
      tick={{ fill: "#64748b", fontSize: 12 }}
    />
    <Tooltip content={<CustomTooltip />} />

    <Bar dataKey="total" radius={[6, 6, 0, 0]}>
      {monthly.map((_, index) => (
        <Cell
          key={`cell-${index}`}
          fill={COLORS[index % COLORS.length]}
        />
      ))}
    </Bar>
  </BarChart>
</ResponsiveContainer>

</div>



    </div>
  );
};

 
export default Reports;
