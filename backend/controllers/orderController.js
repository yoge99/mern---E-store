const Order = require("../models/Order");
const Cart  = require("../models/Cart");

// Place order
exports.placeOrder = async (req, res) => {
  const { shippingAddress } = req.body;
  try {
    // Get user's cart
    const cart = await Cart.findOne({ user: req.user._id })
      .populate("items.product", "name price");

    if (!cart || cart.items.length === 0)
      return res.status(400).json({ message: "Cart is empty" });

    // Calculate total
    const totalPrice = cart.items.reduce(
      (acc, item) => acc + item.product.price * item.quantity, 0
    );

    // Build order items
    const orderItems = cart.items.map((item) => ({
      product:  item.product._id,
      name:     item.product.name,
      price:    item.product.price,
      quantity: item.quantity,
    }));

    // Create order
    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      totalPrice,
    });

    // Clear cart after order
    cart.items = [];
    await cart.save();

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get my orders
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("items.product", "name image");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get single order
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("items.product", "name image");

    if (!order) return res.status(404).json({ message: "Order not found" });

    // Only owner or admin can view
    if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin)
      return res.status(403).json({ message: "Not authorized" });

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all orders - Admin only
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("items.product", "name");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update order status - Admin only
exports.updateOrderStatus = async (req, res) => {
  const { status, isPaid, isDelivered } = req.body;
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (status)      order.status      = status;
    if (isPaid)      order.isPaid      = isPaid;
    if (isDelivered) order.isDelivered = isDelivered;

    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};