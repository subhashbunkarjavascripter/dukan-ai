
const { ipcMain, BrowserWindow, app } = require("electron");
const db = require("./db/database");
const fs = require("fs");
const path = require("path");
const ExcelJS = require("exceljs");
const bcrypt = require("bcrypt");
const validator = require("validator");
const PDFDocument = require("pdfkit");
const { machineIdSync } = require('node-machine-id');
const { verifyLicenseKey } = require('./utils/license');
const { getBusinessInsights } = require("./ai/aiService.js");




ipcMain.handle("ai:chat", async (event, message) => {
  try {
    const reply = await getBusinessInsights(message);
    return reply;
  } catch (err) {
    console.error(err);
    return "AI Error";
  }
});

ipcMain.handle('get-hwid', async () => {
    try {
        // machineIdSync(true) Windows par hardware UUID nikalta hai jo sabse best hai
        const id = machineIdSync(true); 
        return id;
    } catch (error) {
        console.error("HWID Generation Error:", error);
        return "HARDWARE-ID-ERROR";
    }
});

ipcMain.handle('activate-software', async (event, key) => {
    try {
        const hwid = machineIdSync(true);
        const isValid = verifyLicenseKey(hwid, key);

        if (isValid) {
            // Clean Update Query
            db.prepare(`UPDATE settings SET is_activated = 1, license_key = ? WHERE id = 1`).run(key);
            return { success: true };
        } else {
            return { success: false, message: "Invalid Activation Key!" };
        }
    } catch (error) {
        return { success: false, message: error.message };
    }
});

/* ================= LOGIN ================= */
ipcMain.handle("login", async (e, { username, password }) => {
  try {
    if (!username || !password) throw new Error("Username & password required");
    const user = db.prepare(`
      SELECT id, username, password_hash, role
      FROM users
      WHERE username = ?
    `).get(username.trim());
    if (!user) throw new Error("User not found");

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) throw new Error("Incorrect password");

    return { success: true, user: { id: user.id, username: user.username, role: user.role } };
  } catch (err) {
    return { success: false, message: err.message };
  }
});

/* ================= STAFF ================= */
ipcMain.handle("create-staff", async (e, { username, password }) => {
  try {
    if (!username || !password) throw new Error("Username & password required");
    const hashed = await bcrypt.hash(password, 10);
    db.prepare(`INSERT INTO users (username, password_hash, role) VALUES (?, ?, 'staff')`).run(username.trim(), hashed);
    return { success: true };
  } catch (err) {
    return { success: false, message: "Username may already exist" };
  }
});

ipcMain.handle("get-users", () => {
  try {
    return db.prepare("SELECT id, username, role FROM users").all();
  } catch {
    return [];
  }
});

/* ================= CUSTOMERS ================= */
ipcMain.handle("get-customers", () => {
  return db.prepare(`
    SELECT
      c.id, c.name, c.phone, c.email,
      COUNT(i.id) AS invoice_count,
      IFNULL(SUM(i.total),0) AS total_spent
    FROM customers c
    LEFT JOIN invoices i ON c.id=i.customer_id AND i.is_deleted=0
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `).all();
});

ipcMain.handle("get-customer-detail", (e, id) => {
  const customer = db.prepare("SELECT * FROM customers WHERE id=?").get(id);
  const invoices = db.prepare("SELECT * FROM invoices WHERE customer_id=? ORDER BY created_at DESC").all(id);
  return { customer, invoices };
});

ipcMain.handle("create-customer", (e, { name, email, phone, address }) => {
  if (!name || validator.isEmpty(name.trim())) throw new Error("Name required");
  if (email && !validator.isEmail(email)) throw new Error("Invalid email");
  if (phone && !validator.isMobilePhone(phone, "any")) throw new Error("Invalid phone");
  return db.prepare("INSERT INTO customers (name, email, phone, address) VALUES (?,?,?,?)")
    .run(name.trim(), email?.trim(), phone?.trim(), address?.trim());
});

ipcMain.handle("update-customer", (e, { id, name, phone, email, address }) => {
  return db.prepare("UPDATE customers SET name=?, phone=?, email=?, address=? WHERE id=?")
    .run(name, phone, email, address, id);
});

ipcMain.handle("delete-customer", (e, id) => {
  return db.prepare("DELETE FROM customers WHERE id=?").run(id);
});

/* ================= PRODUCTS ================= */
ipcMain.handle("get-products", () => db.prepare("SELECT * FROM products WHERE is_active=1 ORDER BY created_at DESC").all());
ipcMain.handle("get-inactive-products", () => db.prepare("SELECT * FROM products WHERE is_active=0 ORDER BY created_at DESC").all());
ipcMain.handle("get-low-stock-products", () => db.prepare("SELECT * FROM products WHERE stock<=5 ORDER BY stock ASC").all());

ipcMain.handle("create-product", (e, p) => {
  db.prepare("INSERT INTO products (name, price, gst_percent, stock) VALUES (?,?,?,?)")
    .run(p.name, p.price, p.gst_percent ?? 18, p.stock ?? 0);
  return { success: true };
});

ipcMain.handle("update-product", (e, p) => {
  db.prepare("UPDATE products SET name=?, price=?, gst_percent=?, stock=? WHERE id=?")
    .run(p.name, p.price, p.gst_percent, p.stock, p.id);
  return { success: true };
});

ipcMain.handle("deactivate-product", (e, id) => { db.prepare("UPDATE products SET is_active=0 WHERE id=?").run(id); return { success: true }; });
ipcMain.handle("restore-product", (e, id) => { db.prepare("UPDATE products SET is_active=1 WHERE id=?").run(id); return { success: true }; });
ipcMain.handle("add-stock", (e, { productId, qty }) => {
  db.prepare("UPDATE products SET stock=stock+? WHERE id=?").run(qty, productId);
  db.prepare("INSERT INTO stock_movements (product_id, change, reason) VALUES (?,?,?)").run(productId, qty, "RESTOCK");
  return { success: true };
});

/* ================= INVOICES ================= */
ipcMain.handle("create-invoice", (e, data) => {
  try {
    const { customer, items, invoice_date, gst_enabled } = data;

    if (!customer?.name) throw new Error("Customer name required");
    if (!items || items.length===0) throw new Error("Invoice must have items");

    // CUSTOMER
    let cRow = customer.phone ? db.prepare("SELECT id FROM customers WHERE phone=?").get(customer.phone) : null;
    let customerId;
    if (cRow) {
      customerId = cRow.id;
      db.prepare("UPDATE customers SET name=?, email=?, address=? WHERE id=?")
        .run(customer.name, customer.email, customer.address, customerId);
    } else {
      const res = db.prepare("INSERT INTO customers (name, phone, email, address) VALUES (?,?,?,?)")
        .run(customer.name, customer.phone, customer.email, customer.address);
      customerId = res.lastInsertRowid;
    }

    const invoiceNo = "INV-"+Date.now();
    const phone = customer.phone?.trim() || "N/A"; // fallback agar empty ho
const result = db.prepare(`
  INSERT INTO invoices 
  (invoice_no, customer_id, customer_name, phone, address, subtotal, gst, cgst, sgst, total, gst_enabled, created_at)
  VALUES (?,?,?,?,?,0,0,0,0,0,?,?)
`).run(
  invoiceNo,
  customerId,
  customer.name,
  phone,
  customer.address,
  gst_enabled ? 1 : 0,
  invoice_date || new Date().toISOString()
);


    const invoiceId = result.lastInsertRowid;

    const stmt = db.prepare("INSERT INTO invoice_items (invoice_id, product_id, product_name, qty, price, gst_percent, cgst, sgst, total) VALUES (?,?,?,?,?,?,?,?,?)");

   const isGST = gst_enabled;

items.forEach(i => {
  const qty = i.qty || 0;
  const price = i.price || 0;

  const product = db.prepare("SELECT gst_percent, stock FROM products WHERE id=?").get(i.id);

  if (product.stock < qty) throw new Error(`Insufficient stock for ${i.name}`);

  const gst = isGST ? (i.gst_percent ?? product.gst_percent ?? 0) : 0;

  const itemSubtotal = qty * price;
  const itemGST = isGST ? (itemSubtotal * gst) / 100 : 0;

  const cgst = itemGST / 2;
  const sgst = itemGST / 2;
  const total = itemSubtotal + itemGST;

  stmt.run(invoiceId, i.id, i.name, qty, price, gst, cgst, sgst, total);

  db.prepare("UPDATE products SET stock=stock-? WHERE id=?").run(qty, i.id);
});


    const totals=db.prepare("SELECT SUM(price*qty) as subtotal, SUM(cgst+sgst) as gst, SUM(cgst) as cgst, SUM(sgst) as sgst, SUM(total) as total FROM invoice_items WHERE invoice_id=?").get(invoiceId);
    db.prepare("UPDATE invoices SET subtotal=?, gst=?, cgst=?, sgst=?, total=? WHERE id=?")
      .run(totals.subtotal, totals.gst, totals.cgst, totals.sgst, totals.total, invoiceId);

    return { success: true, invoiceId, invoiceNo };
  } catch(err) { return { success:false, message: err.message }; }
});

ipcMain.handle("get-invoices", ()=>db.prepare("SELECT * FROM invoices WHERE is_deleted=0 ORDER BY created_at DESC").all());
ipcMain.handle("get-invoice", (e, id) => {
  console.log("👉 GET INVOICE ID:", id); // 👈 ADD THIS

  const invoice = db.prepare("SELECT * FROM invoices WHERE id=? AND is_deleted=0").get(id);

  if (!invoice) {
    console.log("❌ NOT FOUND IN DB");
    throw new Error("Invoice not found");
  }

  const items = db.prepare("SELECT * FROM invoice_items WHERE invoice_id=?").all(id);
  const settings = db.prepare("SELECT * FROM settings WHERE id=1").get();

  return { invoice, items, settings };
});

ipcMain.handle("update-invoice",(e,{id,customer_name,subtotal,gst,total})=>{
  db.prepare("UPDATE invoices SET customer_name=?, subtotal=?, gst=?, total=? WHERE id=?").run(customer_name,subtotal,gst,total,id);
  return { success:true };
});
ipcMain.handle("delete-invoice",(e,id)=>{ db.prepare("UPDATE invoices SET is_deleted=1 WHERE id=?").run(id); return { success:true }; });
ipcMain.handle("undo-delete-invoice",(e,id)=>{ db.prepare("UPDATE invoices SET is_deleted=0 WHERE id=?").run(id); return { success:true }; });
ipcMain.handle("permanent-delete-invoice",(e,id)=>{
  db.prepare("DELETE FROM invoice_items WHERE invoice_id=?").run(id);
  db.prepare("DELETE FROM invoices WHERE id=?").run(id);
  return { success:true };
});
ipcMain.handle("get-deleted-invoices", () => {
  return db.prepare(`
    SELECT * FROM invoices 
    WHERE is_deleted = 1 
    ORDER BY created_at DESC
  `).all();
});

ipcMain.handle("search-invoices",(e,kw)=>db.prepare("SELECT * FROM invoices WHERE is_deleted=0 AND (invoice_no LIKE ? OR customer_name LIKE ?) ORDER BY created_at DESC").all(`%${kw}%`,`%${kw}%`));

/* ================= DASHBOARD ================= */
ipcMain.handle("get-dashboard",()=>{
  const today=new Date().toISOString().slice(0,10);
  const totalInvoices=db.prepare("SELECT COUNT(*) as count FROM invoices WHERE is_deleted=0").get().count;
  const totalRevenue=db.prepare("SELECT SUM(total) as sum FROM invoices WHERE is_deleted=0").get().sum||0;
  const paidAmount=db.prepare("SELECT SUM(total) as sum FROM invoices WHERE status='PAID' AND is_deleted=0").get().sum||0;
  const pendingAmount=db.prepare("SELECT SUM(total) as sum FROM invoices WHERE status='PENDING' AND is_deleted=0").get().sum||0;
  const todaySales=db.prepare("SELECT SUM(total) as sum FROM invoices WHERE created_at=? AND is_deleted=0").get(today).sum||0;
  const todayInvoices=db.prepare("SELECT COUNT(*) as count FROM invoices WHERE created_at=? AND is_deleted=0").get(today).count||0;
  const recentInvoices=db.prepare("SELECT id, invoice_no as billNo, customer_name as customer, total as amount, status FROM invoices WHERE is_deleted=0 ORDER BY id DESC LIMIT 5").all();
  return { totalInvoices,totalRevenue,paidAmount,pendingAmount,todaySales,todayInvoices,recentInvoices };
});

/* ================= PRINT ================= */
ipcMain.handle("print-invoice",()=>{
  const win=BrowserWindow.getFocusedWindow();
  win.webContents.print({ printBackground:true });
});

/* ================= REPORTS ================= */
ipcMain.handle("get-report-summary",()=>db.prepare("SELECT COUNT(*) as totalInvoices, IFNULL(SUM(subtotal),0) as totalSubtotal, IFNULL(SUM(gst),0) as totalGST, IFNULL(SUM(total),0) as totalSales FROM invoices WHERE is_deleted=0").get());
ipcMain.handle("get-monthly-reports",()=>db.prepare("SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as invoices, SUM(total) as total FROM invoices WHERE is_deleted=0 GROUP BY month ORDER BY month DESC").all());
ipcMain.handle("get-reports-by-date",(e,from,to)=>db.prepare("SELECT * FROM invoices WHERE date(created_at) BETWEEN ? AND ? AND is_deleted=0").all(from,to));
ipcMain.handle("export-excel",async()=>{
  const rows=db.prepare("SELECT * FROM invoices").all();
  const wb=new ExcelJS.Workbook();
  const ws=wb.addWorksheet("Invoices");
  if(rows.length) { ws.columns=Object.keys(rows[0]).map(k=>({header:k,key:k})); ws.addRows(rows); }
  await wb.xlsx.writeFile("invoices.xlsx");
  return true;
});
ipcMain.handle("export-pdf",()=>{
  const doc=new PDFDocument();
  doc.pipe(fs.createWriteStream("report.pdf"));
  doc.fontSize(18).text("Sales Report").moveDown();
  const rows=db.prepare("SELECT * FROM invoices").all();
  rows.forEach(r=>doc.text(`${r.invoice_no} - ₹${r.total}`));
  doc.end();
});
ipcMain.handle("customer-sales",()=>db.prepare("SELECT customer_name, SUM(total) as total FROM invoices WHERE is_deleted=0 GROUP BY customer_name").all());

/* ================= SETTINGS ================= */
// ipcMain.handle("get-settings",()=>db.prepare("SELECT * FROM settings WHERE id=1").get());
ipcMain.handle('get-settings', async () => {
    try {
        const row = db.prepare("SELECT * FROM settings WHERE id = 1").get();
        return row || { is_activated: 0 };
    } catch (err) {
        console.error("Get Settings Error:", err);
        return { is_activated: 0 };
    }
});
ipcMain.handle("save-settings", (e, data) => {
  db.prepare(`
    INSERT INTO settings (id, company_name, address, mobile, gst_number, gst_enabled, logo)
    VALUES (1,?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET
      company_name=excluded.company_name,
      address=excluded.address,
      mobile=excluded.mobile,
      gst_number=excluded.gst_number,
      gst_enabled=excluded.gst_enabled,
      logo=excluded.logo
  `).run(
    data.company_name,
    data.address,
    data.mobile,
    data.gst_number,
    data.gst_enabled ? 1 : 0,
    data.logo || null
  );

  return { success: true };
});

/* ================= GENERATE PDF INVOICE ================= */
ipcMain.handle("generate-invoice-pdf",async(e,html)=>{
  const win=new BrowserWindow({show:false});
  await win.loadURL("data:text/html;charset=utf-8,"+encodeURIComponent(html));
  const pdfPath=path.join(app.getPath("desktop"),`Invoice-${Date.now()}.pdf`);
  const pdf=await win.webContents.printToPDF({printBackground:true});
  fs.writeFileSync(pdfPath,pdf);
  win.close();
  return pdfPath;
});
