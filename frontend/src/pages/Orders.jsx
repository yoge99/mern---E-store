import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Orders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return navigate("/login");
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await API.get("/orders/my");
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending":    return "bg-yellow-100 text-yellow-600";
      case "Processing": return "bg-blue-100 text-blue-600";
      case "Shipped":    return "bg-purple-100 text-purple-600";
      case "Delivered":  return "bg-green-100 text-green-600";
      case "Cancelled":  return "bg-red-100 text-red-600";
      default:           return "bg-gray-100 text-gray-600";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Pending":    return "⏳";
      case "Processing": return "⚙️";
      case "Shipped":    return "🚚";
      case "Delivered":  return "✅";
      case "Cancelled":  return "❌";
      default:           return "📦";
    }
  };

  if (loading)
    return <div className="text-center py-20 text-gray-500 text-xl">Loading orders...</div>;

  if (orders.length === 0)
    return (
      <div className="text-center py-20">
        <p className="text-6xl mb-4">📦</p>
        <p className="text-gray-500 text-xl mb-6">No orders yet!</p>
        <button
          onClick={() => navigate("/")}
          className="bg-yellow-400 text-black px-6 py-3 rounded-xl font-semibold hover:bg-yellow-500"
        >
          Start Shopping
        </button>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">📦 My Orders</h1>

      <div className="flex flex-col gap-6">
        {orders.map((order) => (
          <div key={order._id} className="bg-white rounded-2xl shadow-lg overflow-hidden">

            {/* Order Header */}
            <div className="bg-gray-50 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b">
              <div>
                <p className="text-xs text-gray-400 mb-1">ORDER ID</p>
                <p className="font-mono text-sm text-gray-600">{order._id}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 mb-1">PLACED ON</p>
                <p className="text-sm text-gray-600">
                  {new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric", month: "long", year: "numeric"
                  })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 mb-1">TOTAL</p>
                <p className="font-bold text-yellow-500 text-lg">₹{order.totalPrice}</p>
              </div>
              <span className={`px-4 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
                {getStatusIcon(order.status)} {order.status}
              </span>
            </div>

            {/* Order Items */}
            <div className="px-6 py-4 flex flex-col gap-3">
              {order.items.map((item, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="bg-gray-100 w-14 h-14 rounded-lg flex items-center justify-center flex-shrink-0">
                    {item.product?.image ? (
                      <img src={item.product.image} alt={item.name}
                        className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <span className="text-2xl">🛍️</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{item.name}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-bold text-gray-700">₹{item.price * item.quantity}</p>
                </div>
              ))}
            </div>

            {/* Shipping Address */}
            <div className="px-6 py-4 bg-gray-50 border-t">
              <p className="text-xs text-gray-400 mb-1">SHIPPING ADDRESS</p>
              <p className="text-sm text-gray-600">
                {order.shippingAddress.street}, {order.shippingAddress.city},{" "}
                {order.shippingAddress.state} - {order.shippingAddress.pincode}
              </p>
            </div>

            {/* Payment Status */}
            <div className="px-6 py-3 flex gap-6 border-t">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">PAYMENT</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  order.isPaid ? "bg-green-100 text-green-600" : "bg-red-100 text-red-500"
                }`}>
                  {order.isPaid ? "✅ Paid" : "❌ Unpaid"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">DELIVERY</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  order.isDelivered ? "bg-green-100 text-green-600" : "bg-orange-100 text-orange-500"
                }`}>
                  {order.isDelivered ? "✅ Delivered" : "⏳ Pending"}
                </span>
              </div>
            </div>

          </div>
        ))}
      </div>

      <div className="text-center mt-8">
        <button
          onClick={() => navigate("/")}
          className="bg-yellow-400 text-black px-8 py-3 rounded-xl font-semibold hover:bg-yellow-500 transition"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}