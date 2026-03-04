import { useNavigate } from "react-router-dom";

export default function ProductCard({ product }) {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition duration-300 overflow-hidden">
      <div className="bg-gray-100 h-48 flex items-center justify-center">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-6xl">🛍️</span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-800 text-lg truncate">
          {product.name}
        </h3>
        <p className="text-gray-500 text-sm mt-1 truncate">
          {product.description}
        </p>
        <div className="flex items-center justify-between mt-3">
          <span className="text-yellow-500 font-bold text-xl">
            ₹{product.price}
          </span>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
            {product.category}
          </span>
        </div>
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => navigate(`/product/${product._id}`)}
            className="flex-1 border border-yellow-400 text-yellow-500 py-2 rounded-lg hover:bg-yellow-50 transition text-sm font-medium"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
}