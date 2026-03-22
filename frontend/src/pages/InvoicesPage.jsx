import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const InvoicesPage = () => {
  const [invoices, setInvoices] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadInvoices = async () => {
      const data = await window.api.getInvoices();
      setInvoices(data || []);
    };
    loadInvoices();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6">All Invoices</h1>

      {invoices.length === 0 ? (
        <p className="text-gray-500">No invoices found</p>
      ) : (
        <table className="w-full text-sm bg-white shadow rounded-xl">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Bill No</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr
                key={inv.id}
                onClick={() => navigate(`/invoice/${inv.id}`)}
                className="border-t hover:bg-gray-50 cursor-pointer"
              >
                <td className="p-3">{inv.invoice_no}</td>
<td className="p-3">{inv.customer_name}</td>
<td className="p-3">₹ {inv.total}</td>

                <td className="p-3">
                  <span
                    className={`px-2 py-1 text-xs rounded ${
                      inv.status === "PAID"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {inv.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default InvoicesPage;
