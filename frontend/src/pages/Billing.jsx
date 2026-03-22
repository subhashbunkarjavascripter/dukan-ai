
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Billing = () => {
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(null);
  const [mobileError, setMobileError] = useState("");
  const [formError, setFormError] = useState("");

  const navigate = useNavigate();

  const [customer, setCustomer] = useState({
    name: "",
    mobile: "",
    gst: "",
    address: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const [items, setItems] = useState([]);
  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState(1);

  const [gstEnabled, setGstEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  /* LOAD DATA */
  useEffect(() => {
    window.api.getProducts().then(setProducts);
    window.api.getSettings().then((s) => {
      setSettings(s);
      setGstEnabled(s?.gst_enabled ?? true);
    });
  }, []);

  const product = products.find((p) => p.id === Number(productId));

  /* ADD ITEM */
  const addItem = () => {
    if (!product) return;

    setItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.id === product.id);

      // Agar product already hai → qty badhao
      if (existingIndex !== -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          qty: updated[existingIndex].qty + qty,
        };
        return updated;
      }

      // Naya product add karo
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          gst_percent: product.gst_percent, // ✅ rename to gst_percent
          qty,
        },
      ];
    });

    setProductId("");
    setQty(1);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  /* TOTALS */
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);

  const gstTotal = gstEnabled
    ? items.reduce((s, i) => s + (i.price * i.qty * i.gst_percent) / 100, 0)
    : 0;

  const total = subtotal + gstTotal;

  /* SAVE INVOICE */
const saveInvoice = async () => {
  setFormError("");

  if (!customer.name.trim()) {
    setFormError("Customer name is required");
    return;
  }

  if (items.length === 0) {
    setFormError("Please add at least one product");
    return;
  }

  if (customer.mobile && customer.mobile.length !== 10) {
    setFormError("Mobile number must be exactly 10 digits");
    return;
  }

  try {
    setSaving(true);

   const res = await window.api.createInvoice({
  customer: {
    name: customer.name,
    phone: customer.mobile || "",
    gst: customer.gst || "",
    address: customer.address,
  },
  items,
  subtotal,
  gst: gstTotal,
  total,
  gst_enabled: gstEnabled ? 1 : 0,
  invoice_date: customer.date,
});

console.log("CREATE INVOICE RESPONSE:", res);

if (res.success && res.invoiceId) {
  navigate(`/invoice/${res.invoiceId}`);
} else {
  console.error("Invoice failed:", res);
  setFormError(res.message || "Invoice create failed");
}

  } catch (err) {
    console.error(err);
    setFormError("Failed to create invoice. Please try again.");
  } finally {
    setSaving(false);
  }
};


  if (!settings) return <p>Loading...</p>;

  return (
    <div className="p-6 bg-white rounded shadow space-y-6">
      <h2 className="text-2xl font-bold">Billing</h2>

      {/* CUSTOMER */}
      <div className="grid grid-cols-4 gap-3 bg-gray-50 p-3 rounded">
         <div>
            <label className="text-sm text-black">Customer Name *</label>
            <input
              className="border p-2 rounded w-full"
              placeholder="Enter customer name"
              value={customer.name}
              onChange={(e) =>
                setCustomer({ ...customer, name: e.target.value })
              }
            />
          </div>
         <div>
            <label className="text-sm text-black">Mobile Number</label>
            <input
              className="border p-2 rounded w-full"
              placeholder="10 digit mobile"
              maxLength={10}
              value={customer.mobile}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "");
                setCustomer({ ...customer, mobile: value });

                if (value && value.length !== 10) {
                  setMobileError("Mobile must be 10 digits");
                } else {
                  setMobileError("");
                }
              }}
            />
            {mobileError && (
              <p className="text-red-500 text-xs">{mobileError}</p>
            )}
          </div>
         <div>
            <label className="text-sm text-black">Invoice Date</label>
            <input
              type="date"
              className="border p-2 rounded w-full"
              value={customer.date}
              onChange={(e) =>
                setCustomer({ ...customer, date: e.target.value })
              }
            />
          </div>
       
        <div className="col-span-4">
            <label className="text-sm text-black">Customer Address</label>
            <textarea
              className="border p-2 rounded w-full"
              rows="2"
              placeholder="Enter customer address"
              value={customer.address}
              onChange={(e) =>
                setCustomer({ ...customer, address: e.target.value })
              }
            />
          </div>

         
      </div>

      {/* PRODUCT ADD */}
      <div className="flex gap-3 items-center">
        
        <select
          className="border p-2 rounded w-1/3"
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
        >
          <option value="">Select Product</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} – ₹{p.price}
            </option>
          ))}
        </select>

        <input
          type="number"
          min="1"
          value={qty}
          onChange={(e) => setQty(+e.target.value)}
          className="border p-2 w-20 rounded"
        />

        <button
          onClick={addItem}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Add
        </button>

        <label className="flex items-center gap-2 ml-6 text-sm">
          <input
            type="checkbox"
            checked={gstEnabled}
            onChange={() => setGstEnabled(!gstEnabled)}
          />
          Apply GST
        </label>
      </div>

      {/* PREVIEW */}
      <div className="border p-4 bg-white text-sm">
        {/* SHOP */}
        <div className="text-center border-b pb-2 mb-3">
          <h2 className="text-lg font-bold">{settings.company_name}</h2>
          <p>{settings.address}</p>
          {settings.mobile && <p>Mobile: {settings.mobile}</p>}
          {gstEnabled && settings.gst_number && <p>GSTIN: {settings.gst_number}</p>}
        </div>

        {/* INFO */}
        <div className="flex justify-between mb-3">
          <div>
            <p>
              <b>Bill To:</b> {customer.name || "—"}
            </p>
            {customer.mobile && <p>Mobile: {customer.mobile}</p>}
            {gstEnabled && customer.gst && <p>GSTIN: {customer.gst}</p>}
          </div>
          <div>
            <p>Date: {customer.date}</p>
          </div>
        </div>

        {/* ITEMS */}
        <table className="w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-1">Item</th>
              <th className="border p-1">Qty</th>
              <th className="border p-1">Rate</th>
              {gstEnabled && <th className="border p-1">GST</th>}
              <th className="border p-1">Amount</th>
              <th className="border p-1"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((i, idx) => (
              <tr key={idx}>
                <td className="border p-1">{i.name}</td>
                <td className="border p-1">{i.qty}</td>
                <td className="border p-1">₹{i.price}</td>
                {gstEnabled && <td className="border p-1">{i.gst_percent}%</td>}
                <td className="border p-1">₹{(i.price * i.qty).toFixed(2)}</td>
                <td className="border p-1 text-center">
                  <button onClick={() => removeItem(idx)} className="text-red-500">
                    ✕
                  </button>
                </td>
              </tr>
            ))}

            {items.length === 0 && (
              <tr>
                <td colSpan="6" className="p-3 text-center text-gray-400">
                  No items added
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* TOTAL */}
        <div className="text-right mt-3">
          <p>Subtotal: ₹{subtotal.toFixed(2)}</p>

          {gstEnabled && (
            <>
              <p>CGST: ₹{(gstTotal / 2).toFixed(2)}</p>
              <p>SGST: ₹{(gstTotal / 2).toFixed(2)}</p>
            </>
          )}

          <p className="font-bold text-lg">Grand Total: ₹{total.toFixed(2)}</p>
        </div>
      </div>

      {/* ACTION */}

   
   {formError && (
  <div className="bg-red-100 text-red-700 px-3 py-2 rounded text-sm">
    {formError}
  </div>
)}

      <button
  onClick={saveInvoice}
  disabled={saving}
  className={`px-6 py-2 rounded text-white ${
    saving ? "bg-green-400 cursor-not-allowed" : "bg-green-600"
  }`}
>
  {saving ? "Saving..." : "Create Invoice"}
</button>

 


    </div>
  );
};

export default Billing;
