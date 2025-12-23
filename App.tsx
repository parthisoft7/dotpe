
import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter, Routes, Route, useNavigate, useParams, Link } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Icons, APP_NAME } from './constants';
import { Merchant, Product, Order, CartItem, PaymentStatus } from './types';
import { authService, productService, orderService, getStoreBySlug } from './services/storeService';
import { generateProductDescription } from './services/geminiService';

// --- SHARED COMPONENTS ---

// Fixed: Made children optional in the prop type to resolve TS error when passing children via JSX
const Badge = ({ children, variant = 'indigo' }: { children?: React.ReactNode, variant?: 'indigo' | 'green' | 'amber' | 'slate' }) => {
  const styles = {
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    slate: 'bg-slate-50 text-slate-600 border-slate-200',
  };
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${styles[variant]}`}>
      {children}
    </span>
  );
};

// --- VIEWS ---

const LandingView = () => (
  <div className="p-6 space-y-12 flex flex-col items-center justify-center min-h-[85vh]">
    <div className="text-center space-y-6 max-w-sm">
      <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-indigo-600 text-xs font-bold uppercase tracking-widest">
        <Icons.Sparkles /> Beta Now Live
      </div>
      <h1 className="text-5xl font-extrabold text-slate-900 tracking-tighter leading-[1.1]">
        Your Business, <span className="text-indigo-600">On-Speed.</span>
      </h1>
      <p className="text-slate-500 text-lg leading-relaxed">
        Join 10,000+ Indian merchants scaling their stores with WhatsApp-integrated UPI commerce.
      </p>
    </div>
    
    <div className="w-full space-y-4">
      <Link to="/login" className="flex items-center justify-center w-full py-4 px-6 bg-slate-900 text-white rounded-2xl font-bold shadow-xl shadow-slate-200 active:scale-[0.98] transition-all">
        Build Your Free Store
        <Icons.ChevronRight className="ml-2" />
      </Link>
      <div className="flex items-center justify-center gap-4 text-xs text-slate-400 font-medium pt-4">
        <span className="flex items-center gap-1"><Icons.User className="w-3" /> No Card Required</span>
        <span className="flex items-center gap-1"><Icons.Store className="w-3" /> Setup in 60s</span>
      </div>
    </div>
  </div>
);

const LoginView = ({ onLogin }: { onLogin: (email: string) => void }) => {
  const [email, setEmail] = useState('');
  return (
    <div className="p-8 space-y-8 animate-slide-up">
      <div className="space-y-3">
        <h2 className="text-3xl font-black tracking-tight">Merchant Access</h2>
        <p className="text-slate-500 text-sm">Enter your business email to manage your digital shopfront.</p>
      </div>
      <div className="space-y-5">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Business Email</label>
          <input 
            type="email" 
            placeholder="ceo@yourbrand.in" 
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none font-medium"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <button 
          onClick={() => onLogin(email)}
          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 active:scale-95 transition-all"
        >
          Enter Dashboard
        </button>
      </div>
    </div>
  );
};

const DashboardView = ({ user }: { user: Merchant }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  
  useEffect(() => {
    setOrders(orderService.getMerchantOrders(user.id));
  }, [user.id]);

  const stats = useMemo(() => {
    const paidOrders = orders.filter(o => o.payment_status === PaymentStatus.PAID);
    return {
      revenue: paidOrders.reduce((acc, curr) => acc + curr.total_amount, 0),
      count: orders.length,
      conversion: orders.length > 0 ? ((paidOrders.length / orders.length) * 100).toFixed(0) : 0
    };
  }, [orders]);

  const shareStore = () => {
    const text = `Check out our store: https://demo.app/#/s/${user.store_slug}`;
    if (navigator.share) {
      navigator.share({ title: user.name, text, url: `https://demo.app/#/s/${user.store_slug}` });
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
    }
  };

  return (
    <div className="p-5 space-y-8 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Analytics</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Last 30 Days</p>
        </div>
        <button onClick={shareStore} className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100 shadow-sm active:scale-90 transition-all">
          <Icons.Share />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-5 bg-indigo-600 rounded-[2rem] text-white shadow-xl shadow-indigo-100 col-span-2">
          <p className="text-indigo-100 text-[10px] font-bold uppercase tracking-widest mb-1">Total Revenue</p>
          <div className="flex items-end justify-between">
            <h3 className="text-4xl font-black">₹{stats.revenue.toLocaleString()}</h3>
            <Icons.TrendingUp className="opacity-40 w-12 h-12" />
          </div>
        </div>
        <div className="p-5 bg-white border border-slate-100 rounded-[2rem] shadow-sm">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Orders</p>
          <h3 className="text-2xl font-black text-slate-800">{stats.count}</h3>
        </div>
        <div className="p-5 bg-white border border-slate-100 rounded-[2rem] shadow-sm">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Conv.</p>
          <h3 className="text-2xl font-black text-slate-800">{stats.conversion}%</h3>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-extrabold text-slate-900 tracking-tight">Recent Activity</h3>
          <button className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">View All</button>
        </div>
        {orders.length === 0 ? (
          <div className="p-12 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
            <div className="bg-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm text-slate-300">
              <Icons.Package />
            </div>
            <p className="text-slate-400 text-sm font-medium">No sales yet. Get sharing!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map(order => (
              <div key={order.id} className="p-4 bg-white border border-slate-100 rounded-2xl flex items-center justify-between soft-shadow transition-all active:scale-[0.98]">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs ${order.payment_status === PaymentStatus.PAID ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
                    {order.customer_name[0]}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-800">{order.customer_name}</p>
                    <p className="text-[10px] text-slate-400 font-medium">#{order.id.split('-')[1]}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-black text-sm text-indigo-600">₹{order.total_amount}</p>
                  <Badge variant={order.payment_status === PaymentStatus.PAID ? 'green' : 'amber'}>
                    {order.payment_status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ProductManagementView = ({ user }: { user: Merchant }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', category: 'Electronics', description: '' });

  useEffect(() => {
    setProducts(productService.getMerchantProducts(user.id));
  }, [user.id]);

  const handleAIWrite = async () => {
    if (!newProduct.name) return;
    setLoading(true);
    const desc = await generateProductDescription(newProduct.name, newProduct.category);
    setNewProduct(prev => ({ ...prev, description: desc }));
    setLoading(false);
  };

  const handleAddProduct = () => {
    if (!newProduct.name || !newProduct.price) return;
    const p = productService.addProduct({
      merchant_id: user.id,
      name: newProduct.name,
      price: parseFloat(newProduct.price),
      category: newProduct.category,
      description: newProduct.description || "Premium quality product.",
      image_url: `https://picsum.photos/seed/${newProduct.name}${Math.random()}/600/600`,
      stock: 10
    });
    setProducts([p, ...products]);
    setShowAdd(false);
    setNewProduct({ name: '', price: '', category: 'Electronics', description: '' });
  };

  return (
    <div className="p-5 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Inventory</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{products.length} Products Live</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg active:scale-90 transition-all"
        >
          <Icons.Plus />
        </button>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-md flex flex-col justify-end">
          <div className="bg-white rounded-t-[3rem] p-8 space-y-6 animate-slide-up max-w-md mx-auto w-full">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-black">New Product</h2>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 p-2"><Icons.Plus className="rotate-45" /></button>
            </div>
            
            <div className="space-y-4 max-h-[70vh] overflow-y-auto hide-scrollbar pb-10">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Product Title</label>
                <input 
                  placeholder="e.g. Leather Wallet" 
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium"
                  value={newProduct.name}
                  onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                />
              </div>
              
              <div className="flex gap-4">
                <div className="flex-1 space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Price (INR)</label>
                  <input 
                    placeholder="999" 
                    type="number"
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium"
                    value={newProduct.price}
                    onChange={e => setNewProduct({...newProduct, price: e.target.value})}
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</label>
                  <select 
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium appearance-none"
                    value={newProduct.category}
                    onChange={e => setNewProduct({...newProduct, category: e.target.value})}
                  >
                    <option>Electronics</option>
                    <option>Fashion</option>
                    <option>Food</option>
                    <option>Wellness</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Description</label>
                  <button 
                    onClick={handleAIWrite}
                    disabled={loading}
                    className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-1 hover:underline"
                  >
                    <Icons.Sparkles /> {loading ? 'Writing...' : 'AI Help'}
                  </button>
                </div>
                <textarea 
                  rows={3}
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium text-sm"
                  value={newProduct.description}
                  onChange={e => setNewProduct({...newProduct, description: e.target.value})}
                />
              </div>

              <button 
                onClick={handleAddProduct}
                className="w-full py-5 bg-indigo-600 text-white rounded-[2rem] font-black text-lg shadow-xl shadow-indigo-100 active:scale-95 transition-all mt-4"
              >
                Launch Product
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {products.map(p => (
          <div key={p.id} className="bg-white p-3 border border-slate-100 rounded-3xl flex gap-4 soft-shadow">
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-50 flex-shrink-0">
              <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 py-1 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-slate-800 leading-tight">{p.name}</h4>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{p.category}</p>
              </div>
              <div className="flex items-center justify-between">
                <p className="font-black text-lg text-indigo-600">₹{p.price}</p>
                <Badge variant="slate">{p.stock} in stock</Badge>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const StoreFrontView = () => {
  const { slug } = useParams();
  const [store, setStore] = useState<Merchant | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [customer, setCustomer] = useState({ name: '', phone: '' });
  const [orderCreated, setOrderCreated] = useState<Order | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    if (slug) {
      const s = getStoreBySlug(slug);
      if (s) {
        setStore(s);
        setProducts(productService.getStoreProducts(slug));
      }
    }
  }, [slug]);

  const categories = useMemo(() => ['All', ...Array.from(new Set(products.map(p => p.category)))], [products]);
  const filteredProducts = useMemo(() => selectedCategory === 'All' ? products : products.filter(p => p.category === selectedCategory), [products, selectedCategory]);
  const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const addToCart = (p: Product) => {
    setCart(prev => {
      const exists = prev.find(i => i.id === p.id);
      if (exists) return prev.map(i => i.id === p.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...p, quantity: 1 }];
    });
  };

  const removeFromCart = (pId: string) => {
    setCart(prev => prev.map(i => i.id === pId ? { ...i, quantity: i.quantity - 1 } : i).filter(i => i.quantity > 0));
  };

  const handlePlaceOrder = () => {
    if (!customer.name || !customer.phone) return alert("Missing details");
    const order = orderService.createOrder({
      merchant_id: store!.id,
      customer_name: customer.name,
      customer_phone: customer.phone,
      total_amount: total,
      items: cart.map(item => ({ id: Math.random().toString(), product_id: item.id, name: item.name, quantity: item.quantity, price: item.price }))
    });
    setOrderCreated(order);
  };

  if (!store) return <div className="p-20 text-center font-bold text-slate-300 uppercase tracking-widest">Store not found</div>;

  if (orderCreated) {
    return (
      <div className="min-h-screen bg-white p-8 space-y-10 flex flex-col items-center justify-center text-center animate-slide-up">
        <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 mb-2">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <div className="space-y-3">
          <h2 className="text-3xl font-black tracking-tight">Final Step: Pay ₹{total}</h2>
          <p className="text-slate-400 text-sm">Order #{orderCreated.id.split('-')[1]} is ready. Complete payment to confirm.</p>
        </div>
        <div className="w-full space-y-3">
          {['GPay', 'PhonePe', 'Paytm'].map(app => (
            <button 
              key={app}
              onClick={() => {
                window.location.href = `upi://pay?pa=${store.upi_id}&pn=${encodeURIComponent(store.name)}&am=${total}&cu=INR&tn=${orderCreated.id}`;
                setTimeout(() => {
                  orderService.updatePayment(orderCreated.id, PaymentStatus.PAID);
                  alert("Order confirmed!");
                  window.location.hash = "/";
                }, 1500);
              }}
              className="w-full py-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center gap-3 font-bold hover:bg-slate-100 transition-all"
            >
               Pay with {app}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfcfd] max-w-md mx-auto relative pb-32">
      <div className="bg-white pt-10 pb-6 px-6 space-y-5 shadow-sm rounded-b-[3rem]">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-600 text-white flex items-center justify-center font-black text-2xl shadow-lg shadow-indigo-100">
            {store.name[0]}
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter uppercase">{store.name}</h1>
            <div className="flex items-center gap-2 mt-0.5">
               <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
               <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Active Store</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest whitespace-nowrap border transition-all ${
                selectedCategory === cat ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-slate-400 border-slate-100 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 grid grid-cols-2 gap-4">
        {filteredProducts.map(p => (
          <div key={p.id} className="bg-white border border-slate-100 rounded-[2rem] overflow-hidden soft-shadow transition-all active:scale-95 flex flex-col">
            <div className="aspect-square bg-slate-50 relative overflow-hidden">
               <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
               <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded-full border border-white/20">
                  <p className="text-[10px] font-black text-indigo-600">₹{p.price}</p>
               </div>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <h4 className="font-bold text-xs text-slate-800 line-clamp-2">{p.name}</h4>
              <button 
                onClick={() => addToCart(p)}
                className="mt-3 w-full py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-md shadow-indigo-50"
              >
                Add To Cart
              </button>
            </div>
          </div>
        ))}
      </div>

      {cart.length > 0 && !showCheckout && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-[360px] glass-header p-4 rounded-[2rem] flex items-center justify-between border border-indigo-100 shadow-2xl animate-slide-up">
          <div className="pl-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{cart.reduce((a,c) => a+c.quantity, 0)} Items</p>
            <p className="font-black text-lg text-indigo-600 tracking-tight">₹{total}</p>
          </div>
          <button 
            onClick={() => setShowCheckout(true)}
            className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-indigo-100"
          >
            Checkout
          </button>
        </div>
      )}

      {showCheckout && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[100] flex flex-col justify-end">
           <div className="bg-white rounded-t-[3.5rem] p-8 space-y-6 animate-slide-up max-w-md mx-auto w-full">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-black tracking-tight">Delivery Details</h2>
                <button onClick={() => setShowCheckout(false)} className="bg-slate-50 p-2 rounded-full text-slate-400">
                  <Icons.Plus className="rotate-45" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                  <input 
                    placeholder="Enter your name" 
                    className="w-full p-4 border border-slate-100 bg-slate-50 rounded-2xl outline-none font-medium focus:bg-white"
                    value={customer.name}
                    onChange={e => setCustomer({...customer, name: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Contact Number</label>
                  <input 
                    placeholder="+91 98765-43210" 
                    className="w-full p-4 border border-slate-100 bg-slate-50 rounded-2xl outline-none font-medium focus:bg-white"
                    value={customer.phone}
                    onChange={e => setCustomer({...customer, phone: e.target.value})}
                  />
                </div>
                
                <div className="pt-6 border-t border-slate-100 flex justify-between items-center">
                   <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Grand Total</p>
                   <p className="text-3xl font-black text-indigo-600 tracking-tighter">₹{total}</p>
                </div>
                
                <button 
                  onClick={handlePlaceOrder}
                  className="w-full py-5 bg-slate-900 text-white rounded-[2rem] font-black text-lg shadow-2xl active:scale-95 transition-all"
                >
                  Pay Now
                </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

// --- APP CORE ---

const AppContent = () => {
  const [user, setUser] = useState<Merchant | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const u = authService.getCurrentUser();
    if (u) setUser(u);
  }, []);

  const handleLogin = (email: string) => {
    if (!email) return;
    const u = authService.login(email);
    setUser(u);
    navigate('/dashboard');
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    navigate('/');
  };

  return (
    <Routes>
      <Route path="/" element={<Layout hideNav><LandingView /></Layout>} />
      <Route path="/login" element={<Layout hideNav><LoginView onLogin={handleLogin} /></Layout>} />
      <Route path="/dashboard" element={user ? <Layout user={user} onLogout={handleLogout}><DashboardView user={user} /></Layout> : <LandingView />} />
      <Route path="/products" element={user ? <Layout user={user} onLogout={handleLogout}><ProductManagementView user={user} /></Layout> : <LandingView />} />
      <Route path="/s/:slug" element={<StoreFrontView />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;
