
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  DollarSign,
  CheckCircle,
  Clock,
  Trash2
} from "lucide-react";
import AIChat from "../components/AIChat";


const Dashboard = () => {
  const [data, setData] = useState(null);
  const [toast, setToast] = useState(null);
 const navigate = useNavigate();


  const loadDashboard = async () => {
    const res = await window.api.getDashboard();
    setData(res);
  };

  useEffect(() => {
    loadDashboard();
  }, []);





  const handleDelete = async (id) => {
  await window.api.deleteInvoice(id);
  loadDashboard();

  // show toast
  setToast({ id });

  // auto hide after 5 sec
  setTimeout(() => {
    setToast(null);
  }, 5000);
};
const handleUndo = async () => {
  if (!toast?.id) return;

  await window.api.undoDeleteInvoice(toast.id);
  loadDashboard();
  setToast(null);
};


 
  if (!data) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 space-y-6 relative">

      {/* ================= STATS CARDS ================= */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard title="Total Invoices" value={data.totalInvoices} icon={<FileText />} bg="bg-blue-100" />
        <StatCard title="Total Revenue" value={`₹ ${Number(data.totalRevenue).toFixed(2)}`} icon={<DollarSign />} bg="bg-green-100" />
        <StatCard title="Paid Amount" value={`₹ ${Number(data.paidAmount).toFixed(2)}`} icon={<CheckCircle />} bg="bg-emerald-100" />
        <StatCard title="Pending Amount" value={`₹ ${Number(data.pendingAmount).toFixed(2)}`} icon={<Clock />} bg="bg-yellow-100" />
      </div>

      {/* ================= TODAY ================= */}
      <div className="bg-white shadow rounded-xl p-4">
        <h2 className="text-lg font-semibold mb-2">Today Overview</h2>
        <div className="flex justify-between">
          <div>Invoices: {data.todayInvoices}</div>
          <div>Sales: ₹ {Number(data.todaySales).toFixed(2)}</div>
        </div>
      </div>

      {/* ================= AI ASSISTANT ================= */}
<div className="bg-white shadow rounded-xl p-4">
  <h2 className="text-lg font-semibold mb-3">🤖 Hyntex AI Assistant</h2>

  <p className="text-sm text-gray-500 mb-3">
    Ask anything about your business insights, sales, or products
  </p>

  <AIChat />
</div>


      {/* ================= RECENT ================= */}
     <div className="bg-white shadow rounded-xl p-4">
  <div className="flex justify-between items-center mb-4">
    <h2 className="text-lg font-semibold">Recent Invoices</h2>
    <button
      onClick={() => navigate("/invoices")}
      className="text-sm text-blue-600 hover:underline"
    >
      View All
    </button>
  </div>

<div className="space-y-3">
  {data.recentInvoices.slice(0, 5).map((inv) => (
    <div
      key={inv.id}
      className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md hover:border-gray-300 transition-all duration-200 group"
    >
      {/* LEFT SECTION */}
      <div
        onClick={() => navigate(`/invoice/${inv.id}`)}
        className="flex-1 cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center bg-blue-50 text-blue-600 rounded-lg text-sm font-semibold">
            {inv.billNo.slice(-2)}
          </div>

          <div>
            <p className="font-semibold text-gray-800">
              {inv.billNo}
            </p>
            <p className="text-sm text-gray-500">
              {inv.customer}
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT SECTION */}
      <div className="flex items-center gap-6">
        <div className="text-right">
          <p className="text-lg font-semibold text-gray-900">
            ₹ {Number(inv.amount).toFixed(2)}
          </p>

          <span
            className={`text-xs font-medium px-3 py-1 rounded-full ${
              inv.status === "PAID"
                ? "bg-green-50 text-green-600"
                : "bg-yellow-50 text-yellow-600"
            }`}
          >
            {inv.status}
          </span>
        </div>

        {/* DELETE ICON */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(inv.id);
          }}
          className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-600 transition"
          title="Delete Invoice"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  ))}
</div>


</div>

{toast && (
  <div className="fixed bottom-5 right-5 bg-gray-900 text-white px-4 py-3 rounded shadow-lg flex items-center gap-4">
    <span>Invoice moved to Recycle Bin</span>
    <button
      onClick={handleUndo}
      className="text-yellow-400 font-semibold hover:underline"
    >
      Undo
    </button>
  </div>
)}

    </div>
  );
};

const StatCard = ({ title, value, icon, bg }) => {
  return (
    <div className={`p-4 rounded-xl shadow ${bg}`}>
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <h3 className="text-xl font-bold">{value}</h3>
        </div>
        <div className="text-gray-600">{icon}</div>
      </div>
    </div>
  );
};

export default Dashboard;

