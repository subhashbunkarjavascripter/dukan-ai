
import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { invoiceHTML } from "../utils/invoiceTemplate";

const InvoicePreview = () => {
  const { id } = useParams();
  const printRef = useRef(null);
const [message, setMessage] = useState("");

  const [data, setData] = useState(null);
  const [error, setError] = useState("");


  // ✅ react-to-print hook (TOP LEVEL ONLY)
const handleDownloadPDF = async () => {
  if (!data) return;

  try {
    const html = invoiceHTML(data);
    const path = await window.api.generateInvoicePDF(html);

    setMessage(`PDF saved at: ${path}`);

    setTimeout(() => setMessage(""), 4000);
  } catch (e) {
    setMessage("Failed to generate PDF");
  }
};

useEffect(() => {
  if (data) {
    const timer = setTimeout(() => {
      window.print();
    }, 500);

    return () => clearTimeout(timer);
  }
}, [data]);




  useEffect(() => {
  const invoiceId = parseInt(id);

  console.log("PARAM ID:", id);
  console.log("PARSED ID:", invoiceId);

  if (!invoiceId) {
    setError("Invalid Invoice ID");
    return;
  }

  if (!window.api?.getInvoice) {
    setError("IPC API not available");
    return;
  }

  window.api
    .getInvoice(invoiceId)
    .then((res) => {
      console.log("Invoice Data:", res);
      setData(res);
    })
    .catch((err) => {
      console.error(err);
      setError(err.message);
    });
}, [id]);


  // ❌ hooks ke baad hi return
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      {/* 🔥 PRINT AREA — ALWAYS RENDERED */}
      <div
  ref={printRef}
  className="print-area p-6 max-w-3xl mx-auto bg-white text-sm"
>

        {!data ? (
          <p>Loading invoice...</p>
        ) : (
          <>
            {/*
              ===== DATA SAFE DESTRUCTURING =====
            */}
            {(() => {
              const { invoice, items = [], settings } = data;

              const subtotal = Number(invoice.subtotal || 0);
              const cgst = Number(invoice.cgst || 0);
              const sgst = Number(invoice.sgst || 0);
              const gstAmount = Number(invoice.gst || 0);
              const totalWithGst = invoice.gst_enabled
                ? subtotal + gstAmount
                : subtotal;
              return (
                <>
                  {/* SHOP INFO */}
                  <div className="mb-4 text-center">
                    <h1 className="text-2xl font-bold">
  {settings?.company_name || "My Shop"}
</h1>

<p>{settings?.address || "-"}</p>

{settings?.mobile && (
  <p>Phone: {settings.mobile}</p>
)}

{invoice.gst_enabled && gstAmount > 0 && settings?.gst_number && (
  <p>GST: {settings.gst_number}</p>
)}

                  </div>

                  <hr className="my-3 border-gray-400" />

                  {/* CUSTOMER INFO */}
                  <div className="mb-4 grid grid-cols-2 gap-2">
                    <div>
                      <p>
                        <b>Invoice:</b> {invoice.invoice_no}
                      </p>
                      <p>
                        <b>Date:</b> {invoice.created_at}
                      </p>
                    </div>
                    <div>
                      <p>
                        <b>Customer:</b> {invoice.customer_name}
                      </p>
                      <p>Mobile: {invoice.phone || "—"}</p>
<p>Address: {invoice.address || "—"}</p>

                    </div>
                  </div>

                  <hr className="my-2 border-gray-300" />

                  {/* ITEMS TABLE */}
                  <table className="w-full border-collapse mb-4">
                    <thead>
                      <tr className="border-b-2">
                        <th className="p-2 text-left">Product</th>
                        <th className="p-2 text-center">Qty</th>
                        <th className="p-2 text-right">Price</th>
                        <th className="p-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="text-center p-4 text-gray-500"
                          >
                            No items
                          </td>
                        </tr>
                      ) : (
                        items.map((i) => (
                          <tr key={i.id} className="border-b">
                            <td className="p-2">{i.product_name}</td>
                            <td className="p-2 text-center">{i.qty}</td>
                            <td className="p-2 text-right">
                              ₹{Number(i.price).toFixed(2)}
                            </td>
                           <td className="p-2 text-right">
  ₹{(i.price * i.qty).toFixed(2)}
</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>

                  {/* TOTALS */}
                  <div className="text-right space-y-1">
                    <p>Subtotal: ₹{subtotal.toFixed(2)}</p>

                    {invoice.gst_enabled && gstAmount > 0 && (
  <>
    <p>CGST: ₹{cgst.toFixed(2)}</p>
    <p>SGST: ₹{sgst.toFixed(2)}</p>
  </>
)}


                    <hr className="my-1 border-gray-400" />
                    <p className="font-bold text-lg">
                      Grand Total: ₹{totalWithGst.toFixed(2)}
                    </p>
                  </div>
                </>
              );
            })()}
          </>
        )}
      </div>

        {message && (
  <div className="mt-4 text-center text-green-700 bg-green-100 px-4 py-2 rounded">
    {message}
  </div>
)}

      {/* BUTTON */}
      <div className="text-center mt-6 print:hidden">
        <button
  onClick={() => window.print()}
  className="bg-green-600 text-white px-6 py-2 rounded mr-3"
>
  Print
</button>

        <button
         onClick={handleDownloadPDF}
          
          className="bg-blue-600 text-white px-6 py-2 rounded disabled:opacity-50"
        >
         Download PDF
        </button>
      </div>
     
    </div>
  );
};

export default InvoicePreview;
