import React, { useEffect, useState } from "react";
import LowStockModal from "../components/common/LowStockModal";
import FormErrorModal from "../components/common/FormErrorModal";



const LOW_STOCK_LIMIT = 5;

const Products = () => {
  const [products, setProducts] = useState([]);
  const [inactiveProducts, setInactiveProducts] = useState([]);
  const [activeTab, setActiveTab] = useState("active");
  const [lowStockItems, setLowStockItems] = useState([]);
const [showLowStockModal, setShowLowStockModal] = useState(false);
const [hasShownLowStock, setHasShownLowStock] = useState(false);





  const [form, setForm] = useState({
    name: "",
    price: "",
    gst_percent: 18,
    stock: "",
  });

  const [errorModal, setErrorModal] = useState({
  show: false,
  message: ""
});



  const loadProducts = async () => {
    const active = (await window.api.getProducts())?.map(p => ({
      ...p,
      stock: p.stock ?? 0,
      gst_percent: p.gst_percent ?? 18,
    }));
    const inactive = (await window.api.getInactiveProducts())?.map(p => ({
      ...p,
      stock: p.stock ?? 0,
      gst_percent: p.gst_percent ?? 18,
    }));
    setProducts(active);
    setInactiveProducts(inactive);

  };
  useEffect(() => {
  const lowStock = products.filter(p => p.stock <= LOW_STOCK_LIMIT);

  if (activeTab === "active" && lowStock.length > 0 && !hasShownLowStock) {
    setLowStockItems(lowStock);
    setShowLowStockModal(true);
    setHasShownLowStock(true);
  }

   if (lowStock.length === 0) {
    setHasShownLowStock(false);
  }

}, [products, activeTab]);


  useEffect(() => {
    loadProducts();
  }, [activeTab]);



  const addProduct = async () => {
   if (!form.name.trim() || form.price === "" || form.stock === "") {
      setErrorModal({
  show: true,
  message: "Please fill all required fields!"
});
return;

    }
     const price = Number(form.price);
  const stock = Number(form.stock);
  const gst = Number(form.gst_percent);


    if (isNaN(price) || isNaN(stock) || isNaN(gst) || price < 0 || stock < 0 || gst < 0) {
      setErrorModal({
  show: true,
  message: "Price, Stock, and GST must be positive numbers!"
});
      return;
    }

    await window.api.createProduct({
      name: form.name,
      price: Number(form.price),
      gst_percent: Number(form.gst_percent),
      stock: Number(form.stock),
    });

    setForm({ name: "", price: "", gst_percent: 18, stock: "" });
    loadProducts();
  };

  const deactivateProduct = async (id) => {
    try {
      await window.api.deactivateProduct(id);
      loadProducts();
    } catch (err) {
      console.error("Error deactivating product:", err);
    }
  };

  const restoreProduct = async (id) => {
    try {
      await window.api.restoreProduct(id);
      loadProducts();
    } catch (err) {
      console.error("Error restoring product:", err);
    }
  };

  const getStockBadge = (stock) => {
    stock = stock ?? 0;
    if (stock === 0) return "bg-red-100 text-red-700";
    if (stock <= LOW_STOCK_LIMIT) return "bg-yellow-100 text-yellow-700";
    return "bg-green-100 text-green-700";
  };

  const dataToShow = activeTab === "active" ? products : inactiveProducts;

  return (
    <div className="space-y-8 bg-gray-50 p-6 rounded-xl shadow">
      <h2 className="text-3xl font-bold text-gray-800"> Product Management</h2>

      {/* Add Product Form */}
      {activeTab === "active" && (
        <div className="bg-white p-6 rounded-xl shadow-md space-y-4">
          <h3 className="text-xl font-semibold">Add New Product</h3>
          <div className="grid grid-cols-4 gap-4">
            <input
              className="border p-2 rounded"
              placeholder="Product Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              className="border p-2 rounded"
              type="number"
              placeholder="Price"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <input
              className="border p-2 rounded"
              type="number"
              placeholder="GST %"
              value={form.gst_percent}
              onChange={(e) => setForm({ ...form, gst_percent: e.target.value })}
            />
            <input
              className="border p-2 rounded"
              type="number"
              placeholder="Stock"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
          </div>
          <button
            onClick={addProduct}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
          >
            ➕ Add Product
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-4">
        <button
          onClick={() => setActiveTab("active")}
          className={`px-4 py-2 rounded-lg ${activeTab === "active" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Active
        </button>
        <button
          onClick={() => setActiveTab("inactive")}
          className={`px-4 py-2 rounded-lg ${activeTab === "inactive" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Inactive
        </button>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl shadow-md overflow-x-auto">
        <table className="w-full text-sm min-w-[600px]">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Price</th>
              <th className="p-3 text-left">GST</th>
              <th className="p-3 text-left">Stock</th>
              <th className="p-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {dataToShow.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3">{p.name}</td>
                <td className="p-3">₹{p.price}</td>
                <td className="p-3">{p.gst_percent}%</td>
                <td className="p-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${getStockBadge(p.stock)}`}
                  >
                    {p.stock}
                  </span>
                </td>
                <td className="p-3 text-center">
                  {activeTab === "active" ? (
                    <button
                      onClick={() => deactivateProduct(p.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Deactivate
                    </button>
                  ) : (
                    <button
                      onClick={() => restoreProduct(p.id)}
                      className="text-green-600 hover:text-green-800"
                    >
                      Restore
                    </button>
                  )}
                </td>
              </tr>
            ))}

            {dataToShow.length === 0 && (
              <tr>
                <td colSpan="5" className="p-6 text-center text-gray-500">
                  No products found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <LowStockModal
  show={showLowStockModal}
  products={lowStockItems}
  onClose={() => {
  setShowLowStockModal(false);
  setHasShownLowStock(true);
}}/>
      <FormErrorModal
  show={errorModal.show}
  message={errorModal.message}
  onClose={() => setErrorModal({ show: false, message: "" })}
/>

    </div>
    
  );
};

export default Products;
