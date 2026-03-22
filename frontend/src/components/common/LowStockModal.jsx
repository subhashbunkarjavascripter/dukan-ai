import React from "react";

const LowStockModal = ({ show, products = [], onClose }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-96">
        
        <h3 className="text-lg font-semibold mb-3 text-red-600">
          ⚠ Low Stock Alert
        </h3>

        <p className="text-sm text-gray-600 mb-3">
          Following products are low in stock:
        </p>

        <div className="max-h-40 overflow-y-auto mb-4">
          {products.map((p) => (
            <div
              key={p.id}
              className="flex justify-between text-sm border-b py-1"
            >
              <span>{p.name}</span>
              <span className="text-red-600 font-semibold">
                {p.stock}
              </span>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            OK
          </button>
        </div>

      </div>
    </div>
  );
};

export default LowStockModal;
