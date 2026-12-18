const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'my_super_secret_key_123';
const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST", "PATCH"] }
});

// --- ROOT ROUTE (Fixes "Cannot GET /" on Render) ---
app.get('/', (req, res) => {
  res.send('Food Delivery App Backend is running!');
});

// --- IN-MEMORY STORAGE (For simplicity) ---
let orders = [];

// Default demo users so you can test right away:
// User: user@test.com / 123456
// Admin: admin@test.com / 123456
let users = [
  {
    id: '1',
    email: 'user@test.com',
    passwordHash: bcrypt.hashSync('123456', 8),
    role: 'user',
    name: 'Test Customer'
  },
  {
    id: '2',
    email: 'admin@test.com',
    passwordHash: bcrypt.hashSync('123456', 8),
    role: 'admin',
    name: 'Store Admin'
  }
];

// --- AUTHENTICATION ROUTES ---

// 1. Unified Login (checks role: 'user' or 'admin')
app.post('/api/auth/login', async (req, res) => {
  const { email, password, role } = req.body;

  const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!foundUser) {
    return res.status(400).json({ message: 'User with this email not found' });
  }

  // Validate role
  if (role && foundUser.role !== role) {
    return res.status(403).json({ message: `Access denied. Account is not registered as ${role}.` });
  }

  // Validate password
  const isMatch = await bcrypt.compare(password, foundUser.passwordHash);
  if (!isMatch) {
    return res.status(400).json({ message: 'Incorrect password' });
  }

  // Generate Token
  const token = jwt.sign({ id: foundUser.id, role: foundUser.role }, JWT_SECRET, { expiresIn: '1d' });

  res.json({
    token,
    user: {
      id: foundUser.id,
      email: foundUser.email,
      name: foundUser.name,
      role: foundUser.role
    }
  });
});

// 2. Register Route (Optional: if you want new signups)
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name, role } = req.body;

  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ message: 'Email already exists' });
  }

  const passwordHash = await bcrypt.hash(password, 8);
  const newUser = {
    id: String(Date.now()),
    email,
    passwordHash,
    name: name || 'User',
    role: role || 'user'
  };

  users.push(newUser);
  res.json({ message: 'User registered successfully!' });
});


// --- REAL-TIME SOCKETS (Kitchen + GPS Map Tracking) ---

io.on('connection', (socket) => {
  // Join room for order tracking
  socket.on('join_order_room', (orderId) => {
    socket.join(orderId);
  });

  // Rider/Driver broadcasts live GPS coordinates
  socket.on('send_rider_location', ({ orderId, lat, lng, status }) => {
    // Send coordinates to the customer watching this specific order
    io.to(orderId).emit('rider_location_updated', {
      orderId,
      lat,
      lng,
      status: status || 'Out for Delivery'
    });
  });
});


// --- ORDER ROUTES ---

// Get All Orders
app.get('/api/orders', (req, res) => {
  res.json(orders);
});

// Create Order
app.post('/api/orders', (req, res) => {
  const newOrder = {
    id: "ORD-" + Math.floor(1000 + Math.random() * 9000),
    items: req.body.items || [],
    totalAmount: req.body.totalAmount || 0,
    status: 'Order Placed',
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  orders.unshift(newOrder);

  // Broadcast new order to Kitchen View
  io.emit('new_order_created', newOrder);

  res.json(newOrder);
});

// Update Order Status
app.patch('/api/orders/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const order = orders.find(o => o.id === id);
  if (order) {
    order.status = status;

    // Broadcast update to customer room & kitchen
    io.emit('order_status_updated', { orderId: id, status });

    res.json(order);
  } else {
    res.status(404).json({ message: "Order not found" });
  }
});

server.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
});