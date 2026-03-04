import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function AdminPanel() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab]         = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState({
    name: "", description: "", price: "", category: "", stock: "", image: ""
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user || !user.isAdmin) return navigate("/");
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [p, o] = await Promise.all([
        API.get("/products"),
        API.get("/orders"),
      ]);
      setProducts(p.data);
      setOrders(o.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async () => {
    if (!form.name || !form.price || !form.category) {
      return setMessage("❌ Name, Price and Category are required!");
    }
    try {
      await API.post("/products", {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      });
      setMessage("✅ Product added successfully!");
      setForm({ name: "", description: "", price: "", category: "", stock: "", image: "" });
      fetchData();
    } catch (err) {
      setMessage("❌ " + (err.response?.data?.message || "Failed to add product"));
    }
    setTimeout(() => setMessage(""), 3000);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await API.delete(`/products/${id}`);
      setMessage("✅ Product deleted!");
      fetchData();
    } catch (err) {
      setMessage("❌ Failed to delete");
    }
    setTimeout(() => setMessage(""), 3000);
  };

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await API.put(`/orders/${orderId}/status`, { status });
      setMessage("✅ Order status updated!");
      fetchData();
    } catch (err) {
      setMessage("❌ Failed to update status");
    }
    setTimeout(() => setMessage(""), 3000);
  };

  if (loading)
    return <div className="text-center py-20 text-gray-500 text-xl">Loading admin panel...</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">⚙️ Admin Panel</h1>
      <p className="text-gray-500 mb-6">Manage your store products and orders</p>

      {/* Tabs */}
      <div className="flex gap-4 mb-8">
        {["products", "orders"].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-6 py-2 rounded-full font-semibold capitalize transition ${
              tab === t ? "bg-yellow-400 text-black" : "bg-gray-200 text-gray-600 hover:bg-yellow-100"
            }`}>
            {t === "products" ? "🛍️ Products" : "📦 Orders"}
          </button>
        ))}
      </div>

      {message && (
        <div className="mb-6 px-4 py-3 rounded-lg bg-gray-100 text-gray-700 font-medium">
          {message}
        </div>
      )}

      {/* PRODUCTS TAB */}
      {tab === "products" && (
        <div>
          {/* Add Product Form */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4">➕ Add New Product</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input placeholder="Product Name *"
                value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <input placeholder="Category *"
                value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <input placeholder="Price (₹) *" type="number"
                value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <input placeholder="Stock"  type="number"
                value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <input placeholder="Image URL (optional)"
                value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400 sm:col-span-2"
              />
              <textarea placeholder="Description *"
                value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400 sm:col-span-2"
              />
            </div>
            <button onClick={handleAddProduct}
              className="mt-4 bg-yellow-400 text-black font-semibold px-6 py-2 rounded-lg hover:bg-yellow-500 transition">
              ➕ Add Product
            </button>
          </div>

          {/* Products List */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <h2 className="text-xl font-bold text-gray-800 p-6 border-b">
              🛍️ All Products ({products.length})
            </h2>
            <div className="divide-y">
              {products.map((p) => (
                <div key={p._id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="bg-gray-100 w-12 h-12 rounded-lg flex items-center justify-center">
                      {p.image ? (
                        <img src={p.image} alt={p.name} className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <span className="text-2xl">🛍️</span>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{p.name}</p>
                      <p className="text-sm text-gray-500">{p.category} • Stock: {p.stock}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="font-bold text-yellow-500">₹{p.price}</span>
                    <button onClick={() => handleDeleteProduct(p._id)}
                      className="text-red-400 hover:text-red-600 font-medium text-sm">
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {tab === "orders" && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <h2 className="text-xl font-bold text-gray-800 p-6 border-b">
            📦 All Orders ({orders.length})
          </h2>
          <div className="divide-y">
            {orders.map((order) => (
              <div key={order._id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex flex-col sm:flex-row justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-gray-400">{order._id}</p>
                    <p className="font-semibold text-gray-800 mt-1">
                      {order.user?.name} — {order.user?.email}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {order.items.length} item(s) • ₹{order.totalPrice} •{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    >
                      {["Pending", "Processing", "Shipped", "Delivered", "Cancelled"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      order.isPaid ? "bg-green-100 text-green-600" : "bg-red-100 text-red-500"
                    }`}>
                      {order.isPaid ? "Paid" : "Unpaid"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}