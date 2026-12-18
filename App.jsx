import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import Login from './Login';
import DeliveryTracker from './DeliveryTracker';

const socket = io('https://food-delivery-app-l4sz.onrender.com', { autoConnect: true });

// Guaranteed working fallback image
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

const STEPS = [
  { id: 'Order Placed', label: 'Order Confirmed', icon: '📝', desc: 'Received by kitchen' },
  { id: 'Preparing', label: 'Preparing', icon: '🔥', desc: 'Chefs grilling fresh' },
  { id: 'Out for Delivery', label: 'En Route', icon: '🛵', desc: 'Rider on the way' },
  { id: 'Delivered', label: 'Delivered', icon: '🎉', desc: 'Enjoy your meal!' },
];

const MENU_ITEMS = [
  {
    id: 1,
    name: 'Wagyu & Truffle Smash Burger',
    cat: 'Burgers',
    price: 499,
    rating: '4.9 ★',
    badge: 'Chef Special',
    cardBg: '#fff0f3',
    accentBg: '#ff4d6d',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    desc: 'Double Wagyu beef smash patties, truffle aioli, melted Gruyère & caramelized onions on a brioche bun.'
  },
  {
    id: 2,
    name: 'Smoked Pork Belly Bao Buns',
    cat: 'Asian Fusion',
    price: 389,
    rating: '4.8 ★',
    badge: 'Trending 🔥',
    cardBg: '#fff7ed',
    accentBg: '#f97316',
    image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80',
    desc: 'Steamed fluffy lotus bao, 12-hour braised pork belly, pickled cucumber & sweet hoisin drizzle.'
  },
  {
    id: 3,
    name: 'Burrata & Hot Honey Sourdough Pizza',
    cat: 'Pizzas',
    price: 529,
    rating: '4.9 ★',
    badge: 'Bestseller',
    cardBg: '#f0fdf4',
    accentBg: '#22c55e',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
    desc: '72-hr fermented sourdough base, creamy fresh burrata ball, spicy pepperoni & habanero hot honey.'
  },
  {
    id: 4,
    name: 'Korean BBQ Cauliflower Bites',
    cat: 'Sides',
    price: 249,
    rating: '4.7 ★',
    badge: 'Vegan 🌿',
    cardBg: '#f0f9ff',
    accentBg: '#0284c7',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
    desc: 'Crispy tempura cauliflower florets tossed in sticky Gochujang glaze, sesame seeds & scallions.'
  },
  {
    id: 5,
    name: 'Fiery Dragonfruit Acai Bowl',
    cat: 'Healthy',
    price: 319,
    rating: '4.8 ★',
    badge: 'Superfood',
    cardBg: '#faf5ff',
    accentBg: '#a855f7',
    image: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=600&q=80',
    desc: 'Blended pink pitaya, organic acai, topped with toasted coconut, chia seeds & fresh berries.'
  },
  {
    id: 6,
    name: 'Slow-Cooked Birria Street Tacos',
    cat: 'Mexican',
    price: 369,
    rating: '4.9 ★',
    badge: 'Spicy 🌶️',
    cardBg: '#fef2f2',
    accentBg: '#ef4444',
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=600&q=80',
    desc: 'Crispy corn tortillas stuffed with melted Oaxaca cheese, shredded beef birria & rich side consomé.'
  },
  {
    id: 7,
    name: 'Wild Mushroom & Truffle Risotto',
    cat: 'Gourmet',
    price: 459,
    rating: '4.9 ★',
    badge: 'Creamy',
    cardBg: '#fffbeb',
    accentBg: '#d97706',
    image: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=600&q=80',
    desc: 'Arborio rice simmered with porcini mushrooms, aged parmesan, white truffle oil & crispy sage.'
  },
  {
    id: 8,
    name: 'Pesto Gnocchi with Burrata',
    cat: 'Pasta',
    price: 389,
    rating: '4.7 ★',
    badge: 'House Made',
    cardBg: '#ecfdf5',
    accentBg: '#10b981',
    image: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281288?auto=format&fit=crop&w=600&q=80',
    desc: 'Pan-seared potato gnocchi coated in fresh basil pine-nut pesto, roasted cherry tomatoes & cream.'
  },
  {
    id: 9,
    name: 'Belgian Chocolate Lava Cake',
    cat: 'Desserts',
    price: 229,
    rating: '4.8 ★',
    badge: 'Sweet Craving',
    cardBg: '#fdf2f8',
    accentBg: '#ec4899',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80',
    desc: 'Warm Belgian dark chocolate cake with an overflowing gooey cocoa core.'
  },
  {
    id: 10,
    name: 'Crispy Garlic Seasoned Wedges',
    cat: 'Sides',
    price: 279,
    rating: '4.8 ★',
    badge: 'Must Try',
    cardBg: '#fefce8',
    accentBg: '#eab308',
    image: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=600&q=80',
    desc: 'Hand-cut potato wedges baked with fresh garlic, parsley & parmesan sprinkle.'
  },
  {
    id: 11,
    name: 'Glazed Hot Buffalo Wings',
    cat: 'Sides',
    price: 299,
    rating: '4.9 ★',
    badge: 'Hot Seller',
    cardBg: '#fff1f2',
    accentBg: '#f43f5e',
    image: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=600&q=80',
    desc: 'Crispy chicken wings tossed in homemade tangy cayenne hot sauce with dip.'
  },
  {
    id: 12,
    name: 'Double Fudge Chocolate Milkshake',
    cat: 'Drinks',
    price: 199,
    rating: '4.8 ★',
    badge: 'Chilled',
    cardBg: '#f0fdfa',
    accentBg: '#14b8a6',
    image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80',
    desc: 'Blend of rich Dutch cocoa ice cream, dark chocolate drip & whipped cream.'
  }
];

function TiltCard({ children, style, className, onClick, maxTilt = 9, lift = 14 }) {
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, glareX: 50, glareY: 50, active: false });

  const handleMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      glareX: px * 100,
      glareY: py * 100,
      active: true,
    });
  };

  const handleLeave = () => setTilt((t) => ({ ...t, rx: 0, ry: 0, active: false }));

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      className={className}
      style={{
        position: 'relative',
        ...style,
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${tilt.active ? -lift : 0}px) scale(${tilt.active ? 1.025 : 1})`,
        transition: tilt.active ? 'transform 0.12s ease-out, box-shadow 0.2s ease' : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease',
        boxShadow: tilt.active
          ? '0 30px 45px -12px rgba(45,55,72,0.28), 0 10px 18px -8px rgba(45,55,72,0.14)'
          : (style && style.boxShadow) || '0 2px 8px rgba(0,0,0,0.02)',
        willChange: 'transform',
      }}
    >
      {children}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.55), transparent 55%)`,
          opacity: tilt.active ? 0.65 : 0,
          transition: 'opacity 0.25s ease',
          pointerEvents: 'none',
          mixBlendMode: 'overlay',
        }}
      />
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [view, setView] = useState('customer'); // 'customer', 'kitchen', 'map'
  const [activeCategory, setActiveCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [selectedItemModal, setSelectedItemModal] = useState(null);
  const [activeCustomerOrder, setActiveCustomerOrder] = useState(null);
  const [kitchenOrders, setKitchenOrders] = useState([]);
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0 });

  const handleHeroMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setHeroTilt({ rx: (0.5 - py) * 16, ry: (px - 0.5) * 16 });
  };
  const resetHeroTilt = () => setHeroTilt({ rx: 0, ry: 0 });

  useEffect(() => {
    axios.get('https://food-delivery-app-l4sz.onrender.com/api/orders')
      .then((res) => setKitchenOrders(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    socket.on('new_order_created', (newOrder) => {
      setKitchenOrders((prev) => [newOrder, ...prev]);
    });

    socket.on('order_status_updated', ({ orderId, status }) => {
      setActiveCustomerOrder((prev) =>
        prev && prev.id === orderId ? { ...prev, status } : prev
      );
      setKitchenOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
      );
    });

    return () => {
      socket.off('new_order_created');
      socket.off('order_status_updated');
    };
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    if (user.role === 'admin') {
      setView('kitchen');
    } else {
      setView('customer');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
  };

  const addToCart = (item, e) => {
    if (e) e.stopPropagation();
    const existing = cart.find((c) => c.id === item.id);
    if (existing) {
      setCart(cart.map((c) => c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
    } else {
      setCart([...cart, { ...item, qty: 1 }]);
    }
  };

  const updateQty = (id, delta) => {
    setCart(cart.map((c) => {
      if (c.id === id) {
        const newQty = c.qty + delta;
        return newQty > 0 ? { ...c, qty: newQty } : null;
      }
      return c;
    }).filter(Boolean));
  };

  const totalItemsCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = subtotal > 0 ? 40 : 0;
  const grandTotal = subtotal + deliveryFee;

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    try {
      const itemNames = cart.map((i) => `${i.name} (x${i.qty})`);
      const res = await axios.post('https://food-delivery-app-l4sz.onrender.com/api/orders', {
        items: itemNames,
        totalAmount: grandTotal,
      });

      setActiveCustomerOrder(res.data);
      setCart([]);
      setIsCartModalOpen(false);
      socket.emit('join_order_room', res.data.id);
    } catch (err) {
      alert("Please ensure backend (node server.js) is running on port 5000!");
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await axios.patch(`https://food-delivery-app-l4sz.onrender.com/api/orders/${orderId}/status`, { status: newStatus });
    } catch (err) {
      console.error(err);
    }
  };

  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src = FALLBACK_IMAGE;
  };

  // If not logged in, render the Login screen
  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // If viewing the live map tracking
  if (view === 'map') {
    return (
      <DeliveryTracker 
        orderId={activeCustomerOrder ? activeCustomerOrder.id : 'ORD-1001'} 
        onBack={() => setView('customer')} 
      />
    );
  }

  const categories = ['All', 'Burgers', 'Asian Fusion', 'Pizzas', 'Sides', 'Healthy', 'Mexican', 'Gourmet', 'Pasta', 'Desserts', 'Drinks'];
  const filteredMenu = MENU_ITEMS.filter((i) => activeCategory === 'All' || i.cat === activeCategory);

  return (
    <div style={{ backgroundColor: '#fcfbf7', minHeight: '100vh', color: '#2d3748', fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif', width: '100%', overflowX: 'hidden', paddingBottom: totalItemsCount > 0 ? '110px' : '40px' }}>
      
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }

        @keyframes rotateContinuous {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes pulseBadgePastel {
          0%, 100% { transform: scale(1) rotate(-4deg); box-shadow: 0 8px 20px rgba(224,122,95,0.25); }
          50% { transform: scale(1.05) rotate(-2deg); box-shadow: 0 12px 28px rgba(224,122,95,0.35); }
        }

        @keyframes marqueeScroll {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }

        @keyframes floatCartUp {
          0% { transform: translate(-50%, 40px) scale(0.95); opacity: 0; }
          100% { transform: translate(-50%, 0px) scale(1); opacity: 1; }
        }

        @keyframes modalPop {
          0% { opacity: 0; transform: scale(0.92) translateY(10px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }

        .card-pro {
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease;
        }

        .card-pro:hover {
          transform: translateY(-6px);
          box-shadow: 0 20px 25px -5px rgba(45, 55, 72, 0.08), 0 8px 10px -6px rgba(45, 55, 72, 0.04);
        }

        .btn-pro {
          transition: all 0.2s ease;
        }

        .btn-pro:hover {
          opacity: 0.92;
          transform: translateY(-1.5px);
        }

        .btn-pro:active {
          transform: translateY(0.5px);
        }

        .rotating-hero-img {
          animation: rotateContinuous 30s linear infinite;
        }

        .floating-cart-bar {
          box-shadow: 0 20px 25px -5px rgba(45, 55, 72, 0.4), 0 8px 10px -6px rgba(45, 55, 72, 0.25);
          animation: floatCartUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease;
        }
        .floating-cart-bar:hover {
          transform: translate(-50%, -4px);
          box-shadow: 0 26px 32px -6px rgba(45, 55, 72, 0.45), 0 10px 14px -6px rgba(45, 55, 72, 0.3);
        }

        @keyframes blobFloatA {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(30px, -20px) scale(1.08); }
        }
        @keyframes blobFloatB {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-25px, 25px) scale(1.06); }
        }
        @keyframes orbitFloat {
          0%, 100% { transform: translateY(0) rotate(var(--r, -6deg)); }
          50% { transform: translateY(-10px) rotate(var(--r, -6deg)); }
        }

        .blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(50px);
          pointer-events: none;
        }

        .btn-3d {
          position: relative;
          box-shadow: 0 5px 0 rgba(0,0,0,0.16), 0 14px 22px -6px rgba(45,55,72,0.35);
        }
        .btn-3d:hover {
          transform: translateY(-2px) !important;
          box-shadow: 0 7px 0 rgba(0,0,0,0.16), 0 18px 26px -6px rgba(45,55,72,0.4);
        }
        .btn-3d:active {
          transform: translateY(4px) !important;
          box-shadow: 0 1px 0 rgba(0,0,0,0.16), 0 4px 8px -2px rgba(45,55,72,0.3);
        }
      `}</style>

      {/* Header */}
      <header style={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid #f1f0ea', position: 'sticky', top: 0, zIndex: 1000, boxShadow: '0 1px 4px rgba(0,0,0,0.03)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
            <span style={{ fontSize: '20px', backgroundColor: '#ff4d6d', width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '12px', color: '#ffffff', fontWeight: '800' }}>
              ✨
            </span>
            <span style={{ fontSize: '22px', fontWeight: '800', letterSpacing: '-0.5px', color: '#2d3748', textTransform: 'uppercase' }}>
              CRAVE<span style={{ color: '#ff4d6d' }}>CRAFT</span>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {currentUser.role !== 'admin' && (
              <button
                onClick={() => setView('customer')}
                style={{
                  padding: '9px 20px',
                  borderRadius: '20px',
                  border: 'none',
                  backgroundColor: view === 'customer' ? '#2d3748' : 'transparent',
                  color: view === 'customer' ? '#ffffff' : '#718096',
                  fontWeight: '600',
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                Our Menu
              </button>
            )}

            {/* Admin/Kitchen view */}
            {(currentUser.role === 'admin' || view === 'kitchen') && (
              <button
                onClick={() => setView('kitchen')}
                style={{
                  padding: '9px 20px',
                  borderRadius: '20px',
                  border: '1px solid #cbd5e0',
                  backgroundColor: view === 'kitchen' ? '#2d3748' : '#ffffff',
                  color: view === 'kitchen' ? '#ffffff' : '#2d3748',
                  fontWeight: '600',
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                Kitchen Console ({kitchenOrders.length})
              </button>
            )}

            {/* Logout button */}
            <button
              onClick={handleLogout}
              style={{
                padding: '8px 14px',
                borderRadius: '16px',
                border: '1px solid #ff4d6d',
                backgroundColor: 'transparent',
                color: '#ff4d6d',
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Sign Out ({currentUser.role})
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner (Only shown for customer view) */}
      {view === 'customer' && (
        <div style={{ 
          background: 'linear-gradient(135deg, #ffe5ec 0%, #f0f3ff 50%, #e8f5e9 100%)', 
          padding: '50px 24px 60px', 
          position: 'relative', 
          overflow: 'hidden', 
          borderBottom: '1px solid #e8e4d9' 
        }}>
          <div className="blob" style={{ width: '260px', height: '260px', top: '-80px', left: '-60px', background: 'radial-gradient(circle, rgba(255,77,109,0.35), transparent 70%)', animation: 'blobFloatA 12s ease-in-out infinite' }} />
          <div className="blob" style={{ width: '220px', height: '220px', bottom: '-70px', right: '4%', background: 'radial-gradient(circle, rgba(34,197,94,0.3), transparent 70%)', animation: 'blobFloatB 14s ease-in-out infinite' }} />
          <div className="blob" style={{ width: '180px', height: '180px', top: '20%', right: '18%', background: 'radial-gradient(circle, rgba(96,165,250,0.28), transparent 70%)', animation: 'blobFloatA 16s ease-in-out infinite reverse' }} />

          <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '40px', alignItems: 'center', position: 'relative', zIndex: 1 }}>
            
            <div style={{ zIndex: 2 }}>
              <span style={{ backgroundColor: '#ffffff', color: '#ff4d6d', padding: '6px 14px', borderRadius: '16px', fontWeight: '800', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                Chef's Feature • ₹499
              </span>
              <h1 style={{ fontSize: '44px', fontWeight: '800', lineHeight: '1.15', color: '#2d3748', margin: '16px 0', textTransform: 'uppercase', letterSpacing: '-0.5px' }}>
                Wagyu & Truffle <br/><span style={{ color: '#ff4d6d' }}>Smash Burger</span>
              </h1>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', margin: '20px 0 28px' }}>
                <div style={{
                  backgroundColor: '#ff4d6d',
                  color: '#ffffff',
                  borderRadius: '50%',
                  width: '80px',
                  height: '80px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '800',
                  animation: 'pulseBadgePastel 4s infinite ease-in-out',
                  lineHeight: '1.1'
                }}>
                  <span style={{ fontSize: '18px' }}>NEW</span>
                  <span style={{ fontSize: '9px', textTransform: 'uppercase' }}>Gourmet</span>
                </div>
                <p style={{ color: '#4a5568', fontSize: '14px', maxWidth: '280px', margin: 0, fontWeight: '500', lineHeight: '1.5' }}>
                  Double Wagyu smash patties, rich truffle aioli, melted Gruyère cheese, caramelized onions on a brioche bun.
                </p>
              </div>

              <button 
                onClick={(e) => addToCart(MENU_ITEMS[0], e)}
                className="btn-pro btn-3d"
                style={{ backgroundColor: '#2d3748', color: '#ffffff', border: 'none', padding: '14px 32px', borderRadius: '24px', fontWeight: '700', fontSize: '14px', textTransform: 'uppercase', cursor: 'pointer' }}
              >
                Order Online Now
              </button>
            </div>

            <div
              onMouseMove={handleHeroMove}
              onMouseLeave={resetHeroTilt}
              style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '340px', perspective: '1200px' }}
            >
              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  transform: `rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg)`,
                  transformStyle: 'preserve-3d',
                  transition: 'transform 0.2s ease-out'
                }}
              >
                <div style={{
                  position: 'absolute',
                  width: '350px',
                  height: '350px',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 70%)',
                  zIndex: 0,
                  transform: 'translateZ(-30px)'
                }} />

                <img 
                  className="rotating-hero-img"
                  referrerPolicy="no-referrer"
                  crossOrigin="anonymous"
                  onError={handleImageError}
                  src={MENU_ITEMS[0].image} 
                  alt="Wagyu Smash Burger" 
                  style={{ 
                    width: '320px', 
                    height: '320px', 
                    objectFit: 'cover', 
                    borderRadius: '50%', 
                    boxShadow: '0 30px 50px rgba(45, 55, 72, 0.28), 0 8px 16px rgba(45, 55, 72, 0.12)',
                    border: '6px solid #ffffff',
                    zIndex: 1,
                    transform: 'translateZ(20px)'
                  }} 
                />
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main style={{ maxWidth: '1280px', margin: '40px auto 0', padding: '0 24px', width: '100%' }}>
        
        {view === 'customer' && (
          <div>
            {/* Category Filter Pills */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '32px', overflowX: 'auto', paddingBottom: '8px' }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  style={{
                    padding: '9px 20px',
                    borderRadius: '20px',
                    whiteSpace: 'nowrap',
                    border: activeCategory === cat ? '1px solid #ff4d6d' : '1px solid #e2e8f0',
                    backgroundColor: activeCategory === cat ? '#ff4d6d' : '#ffffff',
                    color: activeCategory === cat ? '#ffffff' : '#718096',
                    fontWeight: '700',
                    fontSize: '12px',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Colorful Menu Card Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '24px', width: '100%' }}>
              {filteredMenu.map((item) => (
                <TiltCard
                  key={item.id}
                  onClick={() => setSelectedItemModal(item)}
                  maxTilt={8}
                  lift={10}
                  style={{
                    backgroundColor: item.cardBg,
                    borderRadius: '20px',
                    border: '1px solid #eae5db',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ position: 'relative', height: '180px', overflow: 'hidden' }}>
                      <img 
                        referrerPolicy="no-referrer" 
                        crossOrigin="anonymous" 
                        onError={handleImageError} 
                        src={item.image} 
                        alt={item.name} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                      <span style={{ position: 'absolute', top: '12px', right: '12px', backgroundColor: item.accentBg, color: '#ffffff', fontSize: '10px', fontWeight: '800', padding: '4px 10px', borderRadius: '10px', textTransform: 'uppercase' }}>
                        {item.badge}
                      </span>
                    </div>

                    <div style={{ padding: '18px' }}>
                      <h3 style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: '800', color: '#2d3748' }}>{item.name}</h3>
                      <p style={{ color: '#4a5568', fontSize: '12px', margin: 0, lineHeight: '1.45', fontWeight: '500' }}>{item.desc}</p>
                    </div>
                  </div>

                  <div style={{ padding: '16px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'rgba(255,255,255,0.4)' }}>
                    <span style={{ fontSize: '18px', fontWeight: '800', color: '#2d3748' }}>₹{item.price}</span>
                    <button
                      onClick={(e) => addToCart(item, e)}
                      className="btn-pro"
                      style={{
                        backgroundColor: item.accentBg,
                        color: '#ffffff',
                        border: 'none',
                        padding: '8px 18px',
                        borderRadius: '12px',
                        fontWeight: '800',
                        fontSize: '12px',
                        textTransform: 'uppercase',
                        cursor: 'pointer'
                      }}
                    >
                      + Add
                    </button>
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>
        )}

        {/* Kitchen Dashboard View */}
        {view === 'kitchen' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', borderBottom: '1px solid #eee9e0', paddingBottom: '12px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '22px', fontWeight: '800', color: '#2d3748' }}>Kitchen Dispatch Console</h2>
                <p style={{ margin: '4px 0 0', color: '#718096', fontSize: '13px' }}>Manage active orders in real-time</p>
              </div>
              <span style={{ backgroundColor: '#2d3748', color: '#ffffff', padding: '6px 16px', borderRadius: '16px', fontWeight: '700', fontSize: '12px' }}>
                {kitchenOrders.length} Active Orders
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
              {kitchenOrders.map((ord) => (
                <TiltCard key={ord.id} maxTilt={4} lift={6} style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #eee9e0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid #f7f5ee', paddingBottom: '8px' }}>
                      <strong style={{ color: '#ff4d6d', fontSize: '15px' }}>#{ord.id}</strong>
                      <span style={{ backgroundColor: '#f8fafc', color: '#2d3748', border: '1px solid #cbd5e0', padding: '4px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '700' }}>
                        {ord.status}
                      </span>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ fontSize: '11px', color: '#718096', fontWeight: '700', textTransform: 'uppercase', marginBottom: '6px' }}>Items:</div>
                      {ord.items && ord.items.map((itemStr, idx) => (
                        <div key={idx} style={{ fontSize: '13px', fontWeight: '600', color: '#2d3748', padding: '2px 0' }}>
                          • {itemStr}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: '700', margin: '12px 0', color: '#2d3748' }}>
                      <span>Total Amount</span>
                      <span style={{ color: '#ff4d6d' }}>₹{ord.totalAmount || 0}</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      {STEPS.map((step) => (
                        <button
                          key={step.id}
                          onClick={() => handleUpdateStatus(ord.id, step.id)}
                          style={{
                            padding: '8px',
                            borderRadius: '8px',
                            border: ord.status === step.id ? '1px solid #ff4d6d' : '1px solid #e2e8f0',
                            backgroundColor: ord.status === step.id ? '#ff4d6d' : '#fcfbf7',
                            color: ord.status === step.id ? '#ffffff' : '#718096',
                            fontSize: '11px',
                            fontWeight: '600',
                            cursor: 'pointer'
                          }}
                        >
                          {step.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Floating Bottom Cart / Tracking Bar */}
      {view === 'customer' && (totalItemsCount > 0 || activeCustomerOrder) && (
        <div 
          className="floating-cart-bar"
          onClick={() => {
            if (activeCustomerOrder && activeCustomerOrder.status === 'Out for Delivery') {
              setView('map');
            } else {
              setIsCartModalOpen(true);
            }
          }}
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1500,
            width: 'calc(100% - 32px)',
            maxWidth: '520px',
            backgroundColor: '#2d3748',
            border: '1px solid #4a5568',
            borderRadius: '24px',
            padding: '12px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ position: 'relative', backgroundColor: '#ff4d6d', color: '#ffffff', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '16px' }}>
              🛒
              <span style={{ position: 'absolute', top: '-4px', right: '-4px', backgroundColor: '#ffffff', color: '#2d3748', fontSize: '10px', width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>
                {activeCustomerOrder ? '1' : totalItemsCount}
              </span>
            </div>

            <div>
              <div style={{ fontWeight: '700', fontSize: '14px', color: '#ffffff' }}>
                {activeCustomerOrder ? `Order #${activeCustomerOrder.id}` : `${totalItemsCount} ${totalItemsCount === 1 ? 'Item' : 'Items'} Added`}
              </div>
              <div style={{ fontSize: '12px', color: '#a0aec0', fontWeight: '500' }}>
                {activeCustomerOrder ? activeCustomerOrder.status : `Total: ₹${grandTotal}`}
              </div>
            </div>
          </div>

          <button
            className="btn-pro"
            style={{
              backgroundColor: '#ff4d6d',
              color: '#ffffff',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '16px',
              fontWeight: '700',
              fontSize: '12px',
              textTransform: 'uppercase',
              cursor: 'pointer'
            }}
          >
            {activeCustomerOrder 
              ? (activeCustomerOrder.status === 'Out for Delivery' ? 'Live Map 🗺️' : 'Track Order 🛵') 
              : 'Checkout ➔'}
          </button>
        </div>
      )}

      {/* Cart & Tracking Modal */}
      {isCartModalOpen && (
        <div 
          onClick={() => setIsCartModalOpen(false)}
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(45,55,72,0.5)', backdropFilter: 'blur(3px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              border: '1px solid #eee9e0',
              maxWidth: '460px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
              animation: 'modalPop 0.25s ease forwards'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #f7f5ee', paddingBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: '#2d3748' }}>
                {activeCustomerOrder ? '🛵 Live Order Tracking' : '🛒 Order Summary'}
              </h3>
              <button 
                onClick={() => setIsCartModalOpen(false)}
                style={{ backgroundColor: '#f7f5ee', color: '#718096', border: 'none', width: '28px', height: '28px', borderRadius: '50%', fontWeight: 'bold', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {activeCustomerOrder ? (
              <div>
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <div style={{ fontSize: '11px', color: '#ff4d6d', fontWeight: '800' }}>ORDER #{activeCustomerOrder.id}</div>
                  <h2 style={{ margin: '4px 0', color: '#2d3748', fontSize: '20px', fontWeight: '800' }}>{activeCustomerOrder.status}</h2>
                  <p style={{ color: '#718096', fontSize: '12px', margin: 0 }}>Estimated Delivery in 20-25 mins</p>
                </div>

                {/* If Out for Delivery, show button to open the live GPS Map */}
                {activeCustomerOrder.status === 'Out for Delivery' && (
                  <button
                    onClick={() => {
                      setIsCartModalOpen(false);
                      setView('map');
                    }}
                    style={{
                      width: '100%',
                      margin: '12px 0',
                      padding: '12px',
                      backgroundColor: '#3742fa',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '12px',
                      fontWeight: '700',
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                  >
                    🗺️ Open Live GPS Delivery Map
                  </button>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', margin: '20px 0' }}>
                  {STEPS.map((step, idx) => {
                    const currentIdx = STEPS.findIndex((s) => s.id === activeCustomerOrder.status);
                    const isCompleted = idx <= currentIdx;

                    return (
                      <div key={step.id} style={{ display: 'flex', gap: '12px', opacity: isCompleted ? 1 : 0.35 }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: isCompleted ? '#ff4d6d' : '#e2e8f0', color: isCompleted ? '#ffffff' : '#718096', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '13px' }}>
                          {step.icon}
                        </div>
                        <div>
                          <div style={{ fontWeight: '700', fontSize: '13px', color: '#2d3748' }}>{step.label}</div>
                          <div style={{ fontSize: '11px', color: '#718096' }}>{step.desc}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={() => {
                    setActiveCustomerOrder(null);
                    setIsCartModalOpen(false);
                  }}
                  style={{ width: '100%', padding: '12px', backgroundColor: '#f7f5ee', color: '#2d3748', border: 'none', borderRadius: '14px', fontWeight: '700', cursor: 'pointer', fontSize: '13px' }}
                >
                  Place Another Order
                </button>
              </div>
            ) : (
              <div>
                <div style={{ maxHeight: '240px', overflowY: 'auto', marginBottom: '20px' }}>
                  {cart.map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', paddingBottom: '10px', borderBottom: '1px solid #f7f5ee' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img 
                          referrerPolicy="no-referrer" 
                          crossOrigin="anonymous" 
                          onError={handleImageError} 
                          src={item.image} 
                          alt={item.name} 
                          style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} 
                        />
                        <div>
                          <div style={{ fontWeight: '700', fontSize: '13px', color: '#2d3748' }}>{item.name}</div>
                          <div style={{ color: '#ff4d6d', fontSize: '12px', fontWeight: '700' }}>₹{item.price}</div>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fbf9f5', padding: '4px 10px', borderRadius: '10px', border: '1px solid #eee9e0' }}>
                        <button onClick={() => updateQty(item.id, -1)} style={{ background: 'none', border: 'none', color: '#ff4d6d', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}>-</button>
                        <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#2d3748' }}>{item.qty}</span>
                        <button onClick={() => updateQty(item.id, 1)} style={{ background: 'none', border: 'none', color: '#ff4d6d', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}>+</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ fontSize: '12px', color: '#718096', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Subtotal</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Delivery Fee</span>
                    <span>₹{deliveryFee}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2d3748', fontSize: '16px', fontWeight: '800', paddingTop: '10px', borderTop: '1px solid #f7f5ee' }}>
                    <span>Total Amount</span>
                    <span style={{ color: '#ff4d6d' }}>₹{grandTotal}</span>
                  </div>
                </div>

                <button
                  onClick={handlePlaceOrder}
                  className="btn-pro btn-3d"
                  style={{
                    width: '100%',
                    padding: '14px',
                    backgroundColor: '#ff4d6d',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '16px',
                    fontWeight: '700',
                    fontSize: '13px',
                    textTransform: 'uppercase',
                    cursor: 'pointer'
                  }}
                >
                  Place Order Now (₹{grandTotal})
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Item Detail Modal */}
      {selectedItemModal && (
        <div 
          onClick={() => setSelectedItemModal(null)}
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(45,55,72,0.5)', backdropFilter: 'blur(3px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              border: '1px solid #eee9e0',
              maxWidth: '420px',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
              animation: 'modalPop 0.25s ease forwards'
            }}
          >
            <div style={{ position: 'relative', height: '200px' }}>
              <img 
                referrerPolicy="no-referrer" 
                crossOrigin="anonymous" 
                onError={handleImageError} 
                src={selectedItemModal.image} 
                alt={selectedItemModal.name} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
              <button 
                onClick={() => setSelectedItemModal(null)}
                style={{ position: 'absolute', top: '14px', right: '14px', backgroundColor: '#ffffff', color: '#2d3748', border: 'none', width: '30px', height: '30px', borderRadius: '50%', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '20px', backgroundColor: selectedItemModal.cardBg }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ backgroundColor: selectedItemModal.accentBg, color: '#ffffff', padding: '4px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '800' }}>
                  {selectedItemModal.cat}
                </span>
                <span style={{ color: '#2d3748', fontWeight: '700', fontSize: '12px' }}>
                  {selectedItemModal.rating}
                </span>
              </div>

              <h2 style={{ margin: '0 0 6px', fontSize: '18px', fontWeight: '800', color: '#2d3748' }}>{selectedItemModal.name}</h2>
              <p style={{ color: '#4a5568', fontSize: '12px', lineHeight: '1.5', margin: '0 0 18px', fontWeight: '500' }}>{selectedItemModal.desc}</p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '14px' }}>
                <div>
                  <span style={{ fontSize: '10px', color: '#718096', display: 'block', textTransform: 'uppercase', fontWeight: '700' }}>Price</span>
                  <span style={{ fontSize: '20px', fontWeight: '800', color: selectedItemModal.accentBg }}>₹{selectedItemModal.price}</span>
                </div>

                <button
                  onClick={(e) => {
                    addToCart(selectedItemModal, e);
                    setSelectedItemModal(null);
                  }}
                  className="btn-pro btn-3d"
                  style={{ backgroundColor: selectedItemModal.accentBg, color: '#ffffff', border: 'none', padding: '10px 22px', borderRadius: '14px', fontWeight: '800', fontSize: '12px', textTransform: 'uppercase', cursor: 'pointer' }}
                >
                  Add To Order
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}