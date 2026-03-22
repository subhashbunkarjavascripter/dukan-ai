// import React, { useEffect, useState } from "react";

// import CustomerCard from "./CustomerCard";

// const Customers = () => {
//   const [customers, setCustomers] = useState([]);
//   const [loading, setLoading] = useState(true);
  

//   const [showForm, setShowForm] = useState(false);
//   const [form, setForm] = useState({
//     name: "",
//     email: "",
//     phone: "",
//   });

//   const loadCustomers = async () => {
//     setLoading(true);
//     const data = await window.api.getCustomers();
//     setCustomers(data || []);
//     setLoading(false);
//   };

//   useEffect(() => {
//     loadCustomers();
//   }, []);

//   const addCustomer = async () => {
//     if (!form.name.trim()) return alert("Customer name required");

//     await window.api.createCustomer(form);
//     setForm({ name: "", email: "", phone: "" });
//     setShowForm(false);
//     loadCustomers();
//   };

//   const deleteCustomer = async (id) => {
//     if (!window.confirm("Delete this customer?")) return;
//     await window.api.deleteCustomer(id);
//     loadCustomers();
//   };

//   return (
//     <div className="space-y-6 bg-white p-4 rounded shadow">

//       {/* Header */}
//       <div className="flex justify-between items-center">
//         <h2 className="text-2xl font-bold">Customers</h2>
//         <button
//           onClick={() => setShowForm(!showForm)}
//           className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700"
//         >
//           + Add Customer
//         </button>
//       </div>

//       {/* Add Customer */}
//       {showForm && (
//         <div className="bg-gray-50 p-4 rounded-lg shadow-inner space-y-3">
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//             <input
//               placeholder="Customer Name"
//               className="border p-2 rounded"
//               value={form.name}
//               onChange={(e) =>
//                 setForm({ ...form, name: e.target.value })
//               }
//             />
//             <input
//               placeholder="Email"
//               className="border p-2 rounded"
//               value={form.email}
//               onChange={(e) =>
//                 setForm({ ...form, email: e.target.value })
//               }
//             />
//             <input
//               placeholder="Phone"
//               className="border p-2 rounded"
//               value={form.phone}
//               onChange={(e) =>
//                 setForm({ ...form, phone: e.target.value })
//               }
//             />
//           </div>

//           <div className="flex gap-2">
//             <button
//               onClick={addCustomer}
//               className="bg-green-600 text-white px-4 py-2 rounded shadow"
//             >
//               Save
//             </button>
//             <button
//               onClick={() => setShowForm(false)}
//               className="bg-gray-300 px-4 py-2 rounded"
//             >
//               Cancel
//             </button>
//           </div>
//         </div>
//       )}

//       {/* Cards */}
//       {loading && <p className="text-gray-500">Loading customers...</p>}

//       {!loading && customers.length === 0 && (
//         <p className="text-gray-500">No customers found</p>
//       )}

//       {!loading && customers.length > 0 && (
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//          {customers.map((c) => (
//   <CustomerCard key={c.id} customer={c} />
// ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default Customers;


import React, { useEffect, useState } from "react";
import CustomerCard from "./CustomerCard";

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);

  // 🔔 UI MESSAGE (alert replacement)
  const [message, setMessage] = useState("");

  // ➕ ADD FORM
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  // ✏️ EDIT STATE
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    id: null,
    name: "",
    email: "",
    phone: "",
     address: "",
  });

  const loadCustomers = async () => {
    setLoading(true);
    const data = await window.api.getCustomers();
    setCustomers(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  // ➕ ADD CUSTOMER
  const addCustomer = async () => {
    if (!form.name.trim()) {
      setMessage("Customer name is required");
      return;
    }

    await window.api.createCustomer(form);
    setForm({ name: "", email: "", phone: "" });
    setShowForm(false);
    setMessage("Customer added successfully");
    loadCustomers();

    setTimeout(() => setMessage(""), 3000);
  };

  // ❌ DELETE
  const deleteCustomer = async (id) => {
    if (!window.confirm("Delete this customer?")) return;
    await window.api.deleteCustomer(id);
    setMessage("Customer deleted");
    loadCustomers();
    setTimeout(() => setMessage(""), 3000);
  };

  // ✏️ START EDIT
  const startEdit = (c) => {
    setEditingId(c.id);
    setEditForm({
      id: c.id,
      name: c.name || "",
      email: c.email || "",
      phone: c.phone || "",
      address: c.address || "",
    });
  };

  // ✅ UPDATE
  const updateCustomer = async () => {
    if (!editForm.name.trim()) {
      setMessage("Name is required");
      return;
    }

    await window.api.updateCustomer(editForm);
    setEditingId(null);
    setEditForm({ id: null, name: "", email: "", phone: "" });
    setMessage("Customer updated");
    loadCustomers();
    setTimeout(() => setMessage(""), 3000);
  };

  return (
    <div className="space-y-6 bg-white p-4 rounded shadow">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Customers</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          + Add Customer
        </button>
      </div>

      {/* 🔔 MESSAGE */}
      {message && (
        <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded">
          {message}
        </div>
      )}

      {/* ➕ ADD FORM */}
      {showForm && (
        <div className="bg-gray-50 p-4 rounded-lg space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              placeholder="Customer Name"
              className="border p-2 rounded"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />
            <input
              placeholder="Email"
              className="border p-2 rounded"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />
            <input
              placeholder="Phone"
              className="border p-2 rounded"
              value={form.phone}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value })
              }
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={addCustomer}
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              Save
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="bg-gray-300 px-4 py-2 rounded"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* LIST */}
      {loading && <p className="text-gray-500">Loading customers...</p>}

      {!loading && customers.length === 0 && (
        <p className="text-gray-500">No customers found</p>
      )}

      {!loading && customers.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {customers.map((c) => (
            <div key={c.id}>
              {editingId === c.id ? (
                <div className="border p-4 rounded-lg bg-gray-50 space-y-4">
  <h3 className="font-semibold text-gray-700">
    Edit Customer
  </h3>

  {/* NAME */}
  <div>
    <label className="block text-sm text-gray-600 mb-1">
      Customer Name *
    </label>
    <input
      className="border p-2 w-full rounded"
      placeholder="Enter customer name"
      value={editForm.name}
      onChange={(e) =>
        setEditForm({ ...editForm, name: e.target.value })
      }
    />
  </div>

  {/* PHONE */}
  <div>
    <label className="block text-sm text-gray-600 mb-1">
      Phone Number
    </label>
    <input
      className="border p-2 w-full rounded"
      placeholder="10 digit mobile number"
      maxLength={10}
      value={editForm.phone}
      onChange={(e) =>
        setEditForm({
          ...editForm,
          phone: e.target.value.replace(/\D/g, ""),
        })
      }
    />
  </div>

  {/* EMAIL */}
  <div>
    <label className="block text-sm text-gray-600 mb-1">
      Email Address
    </label>
    <input
      className="border p-2 w-full rounded"
      placeholder="example@email.com"
      value={editForm.email}
      onChange={(e) =>
        setEditForm({ ...editForm, email: e.target.value })
      }
    />
  </div>

  {/* ADDRESS */}
  <div>
    <label className="block text-sm text-gray-600 mb-1">
      Address
    </label>
    <textarea
      rows={2}
      className="border p-2 w-full rounded resize-none"
      placeholder="Customer full address"
      value={editForm.address}
      onChange={(e) =>
        setEditForm({ ...editForm, address: e.target.value })
      }
    />
  </div>

  {/* ACTIONS */}
  <div className="flex gap-3 pt-2">
    <button
      onClick={updateCustomer}
      className="bg-green-600 text-white px-4 py-2 rounded"
    >
      Update
    </button>
    <button
      onClick={() => setEditingId(null)}
      className="bg-gray-300 px-4 py-2 rounded"
    >
      Cancel
    </button>
  </div>
</div>

              ) : (
                <>
                  <CustomerCard customer={c} />
                  <div className="flex gap-3 mt-2 text-sm">
                    <button
                      onClick={() => startEdit(c)}
                      className="text-blue-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteCustomer(c.id)}
                      className="text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Customers;

