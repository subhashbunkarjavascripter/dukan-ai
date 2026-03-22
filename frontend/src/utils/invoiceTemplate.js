export const invoiceHTML = ({ invoice, items, settings }) => {
  const n = (v) => Number(v || 0).toFixed(2);
 const hasGST = invoice.gst_enabled && Number(invoice.gst) > 0;


  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<style>
  body {
    font-family: Arial, sans-serif;
    padding: 24px;
    font-size: 12px;
  }
  h1 { margin: 0 }
  table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 12px;
  }
  th, td {
    border: 1px solid #ccc;
    padding: 6px;
  }
  th { background: #f5f5f5 }
  .right { text-align: right }
  .center { text-align: center }
</style>
</head>
<body>

<h1 style="text-align:center">${settings?.company_name || "My Shop"}</h1>
<p style="text-align:center">${settings?.address || ""}</p>
<p style="text-align:center">${settings.mobile ? `Phone: ${settings.mobile}<br/>` : ""}</p>
<p style="text-align:center">${settings.gst_enabled === 1 && settings.gst_number 
  ? `GST: ${settings.gst_number}` 
  : ""}</p>

<hr />

<table>
<tr>
<td><b>Invoice:</b> ${invoice.invoice_no}</td>
<td><b>Customer:</b> ${invoice.customer_name}</td>
<td class="right"><b>Date:</b> ${invoice.created_at}</td>
</tr>
<tr>
<td><b>Address:</b> ${invoice.address}</td>
<td><b>Phone:</b> ${invoice.phone || "N/A"}</td>

</tr>
</table>

<table>
<thead>
<tr>
<th>Product</th>
<th class="center">Qty</th>
<th class="right">Price</th>
<th class="right">Total</th>
</tr>
</thead>
<tbody>
${items.map(i => `
<tr>
<td>${i.product_name}</td>
<td class="center">${i.qty}</td>
<td class="right">₹${n(i.price)}</td>
<td class="right">₹${n(i.price * i.qty)}</td>

</tr>
`).join("")}
</tbody>
</table>

<table style="width:40%; float:right; margin-top:10px">
<tr>
<td class="right">Subtotal</td>
<td class="right">₹${n(invoice.subtotal)}</td>
</tr>

${hasGST ? `
<tr><td class="right">CGST</td><td class="right">₹${n(invoice.cgst)}</td></tr>
<tr><td class="right">SGST</td><td class="right">₹${n(invoice.sgst)}</td></tr>
` : ""}

<tr>
<td class="right"><b>Grand Total</b></td>
<td class="right"><b>₹${
  invoice.gst_enabled
    ? n(invoice.subtotal + invoice.gst)
    : n(invoice.subtotal)
}</b></td>
</tr>

</table>

</body>
</html>
`;
};
