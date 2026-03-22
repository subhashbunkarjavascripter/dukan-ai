
import React, { useEffect, useState } from "react";

const Settings = () => {

  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    company_name: "",
    address: "",
    mobile: "",
    gst_number: "",
    gst_enabled: true,
  });

  useEffect(() => {
    window.api.getSettings().then((data) => {
      if (data) setForm({ ...form, ...data });
    });
    // eslint-disable-next-line
  }, []);

const save = async () => {
  await window.api.saveSettings(form);

  // 👇 ye add kar
  window.dispatchEvent(new Event("settings-updated"));

  setSaved(true);
  setTimeout(() => setSaved(false), 2000);
};


  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Settings</h2>

      <div className="bg-white p-4 rounded shadow space-y-4">
<label className="text-sm text-gray-500">Company / Shop Name</label>
        <input
          className="border p-2 rounded w-full"
          placeholder="Company / Shop Name"
          value={form.company_name}
          onChange={(e) =>
            setForm({ ...form, company_name: e.target.value })
          }
        />
<label className="text-sm text-gray-500">Address</label>
        <textarea
          className="border p-2 rounded w-full"
          placeholder="Address"
          value={form.address}
          onChange={(e) =>
            setForm({ ...form, address: e.target.value })
          }
        />

<label className="text-sm text-gray-500">Mobile Number</label>
        <input
          className="border p-2 rounded w-full"
          placeholder="Mobile Number"
           maxLength={10}
          value={form.mobile}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, "");
            setForm({ ...form, mobile: value });
          }}
        />

        {/* GST TOGGLE */}
        <div className="flex items-center gap-3">

          <input
            type="checkbox"
            checked={form.gst_enabled}
            onChange={() =>
              setForm({ ...form, gst_enabled: !form.gst_enabled })
            }
          />
          <span className="font-medium">
            Enable GST Billing
          </span>
        </div>

        {/* GST NUMBER */}
        <label className="text-sm text-gray-500">GST Number</label>

        {form.gst_enabled && (
          
          <input
            className="border p-2 rounded w-full"
            placeholder="GST Number"
            value={form.gst_number}
            onChange={(e) =>
              setForm({ ...form, gst_number: e.target.value })
            }
          />
        )}

        <button
          onClick={save}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Save Settings
        </button>
        {saved && (
  <div className="bg-green-100 text-green-700 px-4 py-2 rounded">
    Settings saved successfully
  </div>
)}
      </div>
    </div>
  );
};

export default Settings;
