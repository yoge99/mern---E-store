import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Cart() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [showAddress, setShowAddress] = useState(false);
  const [address, setAddress] = useState({
    street: "", city: "", state: "", pincode: "",
  });

  useEffect(() => {
    if (!user) return navigate("/login");
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const { data } = await API.get("/cart");
      setCart(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;
    try {
      await API.put(`/cart/${productId}`, { quantity });
      fetchCart();
    } catch (err) {
      console.error(err);
    }
  };

  const removeItem = async (productId) => {
    try {
      await API.delete(`/cart/${productId}`);
      fetchCart();
    } catch (err) {
      console.error(err);
    }
  };

  const placeOrder = async () => {
    if (!address.street || !address.city || !address.state || !address.pincode)
      return alert("Please fill all address fields!");
    setOrdering(true);
    try {
      await API.post("/orders", { shippingAddress: address });
      alert("🎉 Order placed successfully!");
      navigate("/orders");
    } catch (err) {
      alert(err.response?.data?.message || "Order failed");
    } finally {
      setOrdering(false);
    }
  };

  const totalPrice = cart?.items?.reduce(
    (acc, item) => acc + item.product.price * item.quantity, 0
  ) || 0;

  if (loading)
    return <div className="text-center py-20 text-gray-500 text-xl">Loading cart...</div>;

  if (!cart || cart.items?.length === 0)
    return (
      <div className="text-center py-20">
        <p className="text-6xl mb-4">🛒</p>
        <p className="text-gray-500 text-xl mb-6">Your cart is empty!</p>
        <button
          onClick={() => navigate("/")}
          className="bg-yellow-400 text-black px-6 py-3 rounded-xl font-semibold hover:bg-yellow-500"
        >
          Continue Shopping
        </button>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">🛒 Your Cart</h1>

      <div className="flex flex-col gap-4 mb-8">
        {cart.items.map((item) => (
          <div
            key={item.product._id}
            className="bg-white rounded-xl shadow p-4 flex items-center gap-4"
          >
            {/* Image */}
            <div className="bg-gray-100 w-20 h-20 rounded-lg flex items-center justify-center flex-shrink-0">
              {item.product.image ? (
                <img src={item.product.image} alt={item.product.name}
                  className="w-full h-full object-cover rounded-lg" />
              ) : (
                <span className="text-3xl">🛍️</span>
              )}
            </div>

            {/* Info */}
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800">{item.product.name}</h3>
              <p className="text-yellow-500 font-bold">₹{item.product.price}</p>
            </div>

            {/* Quantity */}
            <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                className="px-3 py-1 bg-gray-100 hover:bg-gray-200 font-bold"
              >−</button>
              <span className="px-4 py-1 font-semibold">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                className="px-3 py-1 bg-gray-100 hover:bg-gray-200 font-bold"
              >+</button>
            </div>

            {/* Subtotal */}
            <p className="font-bold text-gray-700 w-24 text-right">
              ₹{item.product.price * item.quantity}
            </p>

            {/* Remove */}
            <button
              onClick={() => removeItem(item.product._id)}
              className="text-red-400 hover:text-red-600 text-xl ml-2"
            >🗑️</button>
          </div>
        ))}
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Order Summary</h2>
        <div className="flex justify-between text-gray-600 mb-2">
          <span>Subtotal ({cart.items.length} items)</span>
          <span>₹{totalPrice}</span>
        </div>
        <div className="flex justify-between text-gray-600 mb-2">
          <span>Shipping</span>
          <span className="text-green-500">FREE</span>
        </div>
        <div className="border-t pt-3 flex justify-between font-bold text-xl">
          <span>Total</span>
          <span className="text-yellow-500">₹{totalPrice}</span>
        </div>

        {/* Address Form */}
        {showAddress && (
          <div className="mt-6 flex flex-col gap-3">
            <h3 className="font-semibold text-gray-700">📦 Shipping Address</h3>
            <input
              type="text" placeholder="Street"
              value={address.street}
              onChange={(e) => setAddress({ ...address, street: e.target.value })}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <div className="flex gap-3">
              <input
                type="text" placeholder="City"
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <input
                type="text" placeholder="State"
                value={address.state}
                onChange={(e) => setAddress({ ...address, state: e.target.value })}
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
            <input
              type="text" placeholder="Pincode"
              value={address.pincode}
              onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </div>
        )}

        <div className="flex gap-3 mt-6">
          <button
            onClick={() => navigate("/")}
            className="flex-1 border border-yellow-400 text-yellow-500 py-3 rounded-xl font-semibold hover:bg-yellow-50"
          >
            Continue Shopping
          </button>
          {!showAddress ? (
            <button
              onClick={() => setShowAddress(true)}
              className="flex-1 bg-yellow-400 text-black py-3 rounded-xl font-semibold hover:bg-yellow-500"
            >
              Proceed to Order
            </button>
          ) : (
            <button
              onClick={placeOrder}
              disabled={ordering}
              className="flex-1 bg-green-500 text-white py-3 rounded-xl font-semibold hover:bg-green-600 disabled:opacity-50"
            >
              {ordering ? "Placing Order..." : "✅ Place Order"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
