const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "http://localhost:5173", methods: ["GET", "POST", "PATCH"] }
});

// Store all orders in memory
let orders = [];

io.on('connection', (socket) => {
  // Join room for specific order
  socket.on('join_order_room', (orderId) => {
    socket.join(orderId);
  });
});

// 1. Get All Orders (for Kitchen View on load)
app.get('/api/orders', (req, res) => {
  res.json(orders);
});

// 2. Create Order
app.post('/api/orders', (req, res) => {
  const newOrder = {
    id: "ORD-" + Math.floor(1000 + Math.random() * 9000),
    items: req.body.items || [],
    totalAmount: req.body.totalAmount || 0,
    status: 'Order Placed',
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  orders.unshift(newOrder); // Add to beginning of array

  // 📢 Broadcast new order to ALL connected kitchen dashboards!
  io.emit('new_order_created', newOrder);

  res.json(newOrder);
});

// 3. Update Order Status
app.patch('/api/orders/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const order = orders.find(o => o.id === id);
  if (order) {
    order.status = status;

    // 📢 Broadcast update to specific customer room & kitchen
    io.emit('order_status_updated', { orderId: id, status });

    res.json(order);
  } else {
    res.status(404).json({ message: "Order not found" });
  }
});

server.listen(5000, () => {
  console.log('🚀 Backend server running on http://localhost:5000');
});