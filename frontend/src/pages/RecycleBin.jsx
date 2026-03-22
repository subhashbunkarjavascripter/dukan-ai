

import React, { useEffect, useState } from "react";
import ConfirmModal from "../components/common/ConfirmModal";

const RecycleBin = ({ onBack }) => {
  const [deleted, setDeleted] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmId, setConfirmId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // load deleted invoices
  const loadDeleted = async () => {
    setLoading(true);
    const data = await window.api.getDeletedInvoices();
    setDeleted(data || []);
    setLoading(false);
  };

  

  useEffect(() => {
    loadDeleted();
  }, []);

  // restore invoice
  const restoreInvoice = async (id) => {
    await window.api.undoDeleteInvoice(id);
    loadDeleted();
  };

// const permanentDelete = async () => {
//   if (!confirmId) return;

//   await window.api.permanentDeleteInvoice(confirmId);
//   setShowModal(false);
//   setConfirmId(null);
//   loadDeleted();
// };

const permanentDelete = async () => {
  if (!confirmId) return;

  await window.api.permanentDeleteInvoice(confirmId);
  setShowModal(false);
  setConfirmId(null);
  loadDeleted();
};


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">🗂 Recycle Bin</h2>
        {onBack && (
          <button
            onClick={onBack}
            className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
          >
            ⬅ Back
          </button>
        )}
      </div>

      {/* Content */}
      <div className="bg-white rounded shadow p-4">
        {loading && <p className="text-gray-500">Loading...</p>}

        {!loading && deleted.length === 0 && (
          <p className="text-gray-500">No deleted invoices</p>
        )}

        {!loading && deleted.length > 0 && (
          <div className="space-y-3">
            {deleted.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between border rounded p-3"
              >
                <div>
                  <p className="font-semibold">{inv.invoice_no}</p>
                  <p className="text-sm text-gray-500">
                    {inv.customer_name}
                  </p>
                </div>

               

<div className="flex gap-2">
  <button
    onClick={() => restoreInvoice(inv.id)}
    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
  >
    Restore
  </button>

 <button
  onClick={() => {
    setConfirmId(inv.id);
    setShowModal(true);
  }}
  className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
>
  Delete
</button>

</div>


              </div>
            ))}
          </div>
        )}
      </div>

<ConfirmModal
  show={showModal}
  title="Permanently Delete Invoice?"
  message="This action cannot be undone."
  onConfirm={permanentDelete}
  onCancel={() => {
    setShowModal(false);
    setConfirmId(null);
  }}
/>


    </div>
  );
};

export default RecycleBin;

