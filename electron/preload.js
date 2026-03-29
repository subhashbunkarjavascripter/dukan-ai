
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {

  // ✅ AI
  askAI: (message) => ipcRenderer.invoke("ai:chat", message),



  getHwid: () => ipcRenderer.invoke('get-hwid'),
  activateSoftware: (key) => ipcRenderer.invoke('activate-software', key),
  // Users
  login: (data) => ipcRenderer.invoke("login", data),
  createStaff: (data) => ipcRenderer.invoke("create-staff", data),
  getUsers: () => ipcRenderer.invoke("get-users"),

  // Invoices
  getInvoices: () => ipcRenderer.invoke("get-invoices"),
  getInvoice: (id) => ipcRenderer.invoke("get-invoice", id),
  getInvoiceDetails: (id) => ipcRenderer.invoke("get-invoice-details", id),
  generateInvoicePDF: (html) => ipcRenderer.invoke("generate-invoice-pdf", html),
  createInvoice: (data) => ipcRenderer.invoke("create-invoice", data),
  updateInvoice: (data) => ipcRenderer.invoke("update-invoice", data),
  deleteInvoice: (id) => ipcRenderer.invoke("delete-invoice", id),
  undoDeleteInvoice: (id) => ipcRenderer.invoke("undo-delete-invoice", id),
  getDeletedInvoices: () => ipcRenderer.invoke("get-deleted-invoices"),
  permanentDeleteInvoice: (id) => ipcRenderer.invoke("permanent-delete-invoice", id),

  // Customers
  getCustomers: () => ipcRenderer.invoke("get-customers"),
  getCustomerDetail: (id) => ipcRenderer.invoke("get-customer-detail", id),
  createCustomer: (data) => ipcRenderer.invoke("create-customer", data),
  updateCustomer: (data) => ipcRenderer.invoke("update-customer", data),
  deleteCustomer: (id) => ipcRenderer.invoke("delete-customer", id),

  // Products
  getProducts: () => ipcRenderer.invoke("get-products"),
  getInactiveProducts: () => ipcRenderer.invoke("get-inactive-products"),
  createProduct: (data) => ipcRenderer.invoke("create-product", data),
  updateProduct: (data) => ipcRenderer.invoke("update-product", data),
  deleteProduct: (id) => ipcRenderer.invoke("delete-product", id),
  
  // ✅ Deactivate / Restore
  deactivateProduct: (id) => ipcRenderer.invoke("deactivate-product", id),
  restoreProduct: (id) => ipcRenderer.invoke("restore-product", id),

  getLowStockProducts: () => ipcRenderer.invoke("get-low-stock-products"),

  // Reports & Dashboard
  getReportSummary: () => ipcRenderer.invoke("get-report-summary"),
  getMonthlyReports: () => ipcRenderer.invoke("get-monthly-reports"),
  getSettings: () => ipcRenderer.invoke("get-settings"),
  saveSettings: (data) => ipcRenderer.invoke("save-settings", data),
  getDashboard: () => ipcRenderer.invoke("get-dashboard"),
  printInvoice: () => ipcRenderer.invoke("print-invoice"),
});
