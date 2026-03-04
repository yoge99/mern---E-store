import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct]   = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading]   = useState(true);
  const [message, setMessage]   = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await API.get(`/products/${id}`);
        setProduct(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) return navigate("/login");
    try {
      await API.post("/cart", { productId: product._id, quantity });
      setMessage("✅ Added to cart!");
      setTimeout(() => setMessage(""), 2000);
    } catch (err) {
      setMessage("❌ Failed to add to cart");
    }
  };

  if (loading)
    return <div className="text-center py-20 text-gray-500 text-xl">Loading...</div>;

  if (!product)
    return <div className="text-center py-20 text-gray-500 text-xl">Product not found</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate("/")}
        className="mb-6 text-yellow-500 hover:underline flex items-center gap-1"
      >
        ← Back to Home
      </button>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col md:flex-row">
        {/* Image */}
        <div className="bg-gray-100 md:w-1/2 h-72 md:h-auto flex items-center justify-center">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-9xl">🛍️</span>
          )}
        </div>

        {/* Details */}
        <div className="p-8 md:w-1/2 flex flex-col justify-between">
          <div>
            <span className="text-xs bg-yellow-100 text-yellow-600 px-3 py-1 rounded-full font-medium">
              {product.category}
            </span>
            <h1 className="text-3xl font-bold text-gray-800 mt-3">
              {product.name}
            </h1>
            <p className="text-gray-500 mt-3 leading-relaxed">
              {product.description}
            </p>
            <p className="text-4xl font-bold text-yellow-500 mt-6">
              ₹{product.price}
            </p>
            <p className={`text-sm mt-2 font-medium ${product.stock > 0 ? "text-green-500" : "text-red-500"}`}>
              {product.stock > 0 ? `✅ In Stock (${product.stock} left)` : "❌ Out of Stock"}
            </p>
          </div>

          {/* Quantity + Add to Cart */}
          <div className="mt-6">
            <div className="flex items-center gap-4 mb-4">
              <span className="text-gray-600 font-medium">Quantity:</span>
              <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-lg font-bold"
                >
                  −
                </button>
                <span className="px-6 py-2 font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-lg font-bold"
                >
                  +
                </button>
              </div>
            </div>

            {message && (
              <p className="text-sm mb-3 font-medium">{message}</p>
            )}

            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-1 bg-yellow-400 text-black font-semibold py-3 rounded-xl hover:bg-yellow-500 transition disabled:opacity-50"
              >
                🛒 Add to Cart
              </button>
              <button
                onClick={() => navigate("/cart")}
                className="flex-1 border border-yellow-400 text-yellow-500 font-semibold py-3 rounded-xl hover:bg-yellow-50 transition"
              >
                View Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}