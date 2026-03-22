import React from "react";

const FormErrorModal = ({
  show,
  message,
  onClose
}) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-80">
        <h3 className="text-lg font-semibold mb-3 text-red-600">
          ⚠️ Validation Error
        </h3>

        <p className="text-sm text-gray-600 mb-4">
          {message}
        </p>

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

export default FormErrorModal;
