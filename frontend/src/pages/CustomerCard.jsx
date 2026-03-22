import { useNavigate } from "react-router-dom";

export default function CustomerCard({ customer }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/customers/${customer.id}`)}
      className="cursor-pointer bg-white rounded-xl p-4 shadow-md 
                 hover:shadow-xl transition-all duration-300 
                 border border-gray-100"
    >
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            {customer.name}
          </h2>
          <p className="text-sm text-gray-500">{customer.phone}</p>
        </div>

        <div className="text-right">
          <p className="text-xs text-gray-400">Invoices</p>
          <p className="text-xl font-bold text-blue-600">
            {customer.invoice_count}
          </p>
        </div>
      </div>

      <div className="mt-3 text-xs text-gray-400">
        Click to view details →
      </div>
    </div>
  );
}
