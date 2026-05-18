"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Heart, Phone, Camera, Star, User, LogOut, X, Trash2 } from "lucide-react";
import Decorations from "../components/Decorations";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    // Fetch products
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error(err));

    // Check user login
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      // Fetch their cart
      fetch(`/api/cart?userId=${parsedUser.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.cart) setCart(data.cart);
        });
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setCart([]);
  };

  const addToCart = async (product) => {
    if (!user) {
      window.location.href = "/login";
      return;
    }

    const newCart = [...cart, product];
    setCart(newCart);
    setIsCartOpen(true); // Auto open cart when item added

    // Sync to backend
    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, cart: newCart })
    });
  };

  const removeFromCart = async (index) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);

    if (user) {
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, cart: newCart })
      });
    }
  };

  const cartTotal = cart.reduce((total, item) => total + parseFloat(item.price), 0);

  const checkoutWhatsApp = () => {
    if (cart.length === 0) return;
    
    let message = `Hi HolyMoly! 💕\nI am *${user?.name || "a customer"}*.\nI would like to order:\n\n`;
    
    cart.forEach((item, index) => {
      message += `${index + 1}. ${item.name} - ₹${item.price}\n`;
    });
    
    message += `\n*Total Amount: ₹${cartTotal.toFixed(2)}*\n\nPlease let me know how I can proceed with the payment! ✨`;
    
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/919900627235?text=${encodedMessage}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-pattern text-[var(--color-text)] font-sans relative overflow-hidden">
      <Decorations />
      
      {/* Navbar */}
      <nav className="fixed w-full z-50 glass px-6 py-4 flex justify-between items-center transition-all duration-300 rounded-b-[2rem]">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="HolyMoly Logo" className="w-10 h-10 object-contain rounded-full shadow-sm" />
          <h1 className="text-2xl font-script text-gradient">HolyMoly</h1>
        </div>
        <div className="hidden md:flex gap-8 text-[var(--color-text)] font-medium">
          <a href="#home" className="hover:text-[var(--color-pink-dark)] transition-colors">Home</a>
          <a href="#shop" className="hover:text-[var(--color-pink-dark)] transition-colors">Shop</a>
          <a href="#about" className="hover:text-[var(--color-pink-dark)] transition-colors">About</a>
        </div>
        <div className="flex gap-4 items-center">
          {user ? (
            <div className="flex items-center gap-3 mr-2">
              <span className="text-sm font-medium text-[var(--color-pink-dark)] hidden md:block">Hi, {user.name}</span>
              <button onClick={handleLogout} className="text-gray-500 hover:text-red-500 transition-colors" title="Logout">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 mr-2">
              <a href="/login" className="text-[var(--color-pink-dark)] font-bold hover:opacity-80 transition-opacity px-3 py-1">
                Log in
              </a>
              <a href="/login" className="bg-[var(--color-pink-dark)] text-white font-bold px-4 py-2 rounded-full hover:bg-pink-500 transition-colors soft-shadow hidden sm:block">
                Sign Up
              </a>
            </div>
          )}

          <button className="p-2 bg-white rounded-full text-[var(--color-pink-dark)] soft-shadow hover:scale-110 transition-transform">
            <Heart size={20} />
          </button>
          <button 
            onClick={() => {
              if (user) setIsCartOpen(true);
              else window.location.href = '/login';
            }}
            className="p-2 bg-[var(--color-pink-dark)] text-white rounded-full soft-shadow hover:scale-110 transition-transform flex items-center justify-center relative"
          >
            <ShoppingBag size={20} />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-white text-[var(--color-pink-dark)] text-xs font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cart.length}
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* Cart Sidebar */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/20 z-50 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col rounded-l-3xl overflow-hidden"
            >
              <div className="p-6 border-b flex justify-between items-center bg-gradient-pastel">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <ShoppingBag size={24} /> Your Cart
                </h2>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 bg-white/20 text-white rounded-full hover:bg-white/40 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-grow overflow-y-auto p-6 space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center text-gray-400 py-10 flex flex-col items-center">
                    <Heart size={48} className="text-gray-200 mb-4" />
                    <p>Your cart is empty! Time to add some cute plushies.</p>
                  </div>
                ) : (
                  cart.map((item, index) => (
                    <div key={index} className="flex gap-4 items-center bg-gray-50 p-3 rounded-2xl border border-gray-100">
                      <div className="w-16 h-16 bg-[var(--color-pink-light)] rounded-xl overflow-hidden flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover mix-blend-multiply" />
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-gray-800 line-clamp-1">{item.name}</h4>
                        <div className="text-[var(--color-pink-dark)] font-bold">₹{item.price}</div>
                      </div>
                      <button 
                        onClick={() => removeFromCart(index)}
                        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="p-6 border-t bg-gray-50">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-lg font-bold text-gray-600">Total:</span>
                  <span className="text-2xl font-bold text-[var(--color-pink-dark)]">
                    ₹{cartTotal.toFixed(2)}
                  </span>
                </div>
                <button 
                  onClick={checkoutWhatsApp}
                  disabled={cart.length === 0}
                  className="w-full bg-[var(--color-pink-dark)] text-white font-bold py-4 rounded-full hover:bg-pink-500 transition-colors soft-shadow flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Phone size={20} /> Checkout via WhatsApp
                </button>
                <p className="text-xs text-center text-gray-400 mt-4">
                  You will be redirected to WhatsApp to finalize your order directly with us!
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section id="home" className="pt-32 pb-20 px-6 flex flex-col items-center text-center min-h-[90vh] justify-center relative">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-bold mb-6 text-gradient"
        >
          Handmade With Love 💖
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-lg md:text-xl text-[var(--color-text-light)] max-w-2xl mb-10"
        >
          Welcome to our dreamy crochet café. Discover super cute, aesthetic, and girly crochet creations crafted to bring a smile to your face.
        </motion.p>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="flex gap-4"
        >
          <button
            onClick={() => {
              if (!user) {
                window.location.href = '/login';
              } else {
                document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="bg-[var(--color-pink-dark)] text-white px-8 py-4 rounded-full font-bold text-lg soft-shadow hover:scale-105 hover:bg-pink-500 transition-all"
          >
            Shop Collection
          </button>
          <a href="#about" className="bg-white text-[var(--color-pink-dark)] px-8 py-4 rounded-full font-bold text-lg soft-shadow hover:scale-105 transition-all">
            Our Story
          </a>
        </motion.div>
      </section>

      {/* Shop Section */}
      <section id="shop" className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gradient mb-4">Aesthetic Collection</h2>
          <p className="text-[var(--color-text-light)]">Find your new favorite plushie or accessory</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {products.map((product) => (
            <motion.div 
              key={product.id}
              whileHover={{ y: -10 }}
              className="glass-card overflow-hidden group"
            >
              <div className="relative h-64 overflow-hidden bg-[var(--color-pink-light)]">
                {product.badge && (
                  <span className="absolute top-4 left-4 bg-white text-[var(--color-pink-dark)] px-3 py-1 rounded-full text-xs font-bold z-10 soft-shadow">
                    {product.badge}
                  </span>
                )}
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 mix-blend-multiply" 
                />
              </div>
              <div className="p-6">
                <div className="text-xs text-[var(--color-text-light)] font-medium mb-2">{product.category}</div>
                <h3 className="text-xl font-bold mb-2 text-[var(--color-text)]">{product.name}</h3>
                <p className="text-[var(--color-text-light)] text-sm mb-4 line-clamp-2">{product.description}</p>
                <div className="flex justify-between items-center mt-4">
                  <span className="text-2xl font-bold text-[var(--color-pink-dark)]">₹{product.price}</span>
                  <button onClick={() => addToCart(product)} className="bg-white text-[var(--color-pink-dark)] p-3 rounded-full hover:bg-[var(--color-pink-dark)] hover:text-white transition-colors soft-shadow">
                    <ShoppingBag size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
          {products.length === 0 && (
            <div className="col-span-full text-center py-20 text-[var(--color-text-light)]">
              Products coming soon!
            </div>
          )}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-6 relative">
        <div className="max-w-4xl mx-auto glass-card p-10 md:p-16 flex flex-col md:flex-row gap-10 items-center">
          <div className="w-full md:w-1/3 flex justify-center">
            <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-white soft-shadow relative">
              <div className="absolute inset-0 bg-gradient-pastel animate-pulse-soft"></div>
              <div className="absolute inset-0 flex items-center justify-center font-script text-4xl text-white">VM</div>
            </div>
          </div>
          <div className="w-full md:w-2/3 text-center md:text-left">
            <h2 className="text-3xl font-bold text-gradient mb-4">Meet Vrunda M</h2>
            <p className="text-lg text-[var(--color-text-light)] mb-6 leading-relaxed">
              "HolyMoly is a handmade crochet brand where every product is crafted with creativity, softness, and love. My goal is to bring the Pinterest aesthetic straight to your doorstep!"
            </p>
            <div className="flex gap-4 justify-center md:justify-start">
              <Star className="text-[var(--color-pink)]" fill="currentColor" />
              <Star className="text-[var(--color-pink)]" fill="currentColor" />
              <Star className="text-[var(--color-pink)]" fill="currentColor" />
            </div>
          </div>
        </div>
      </section>

      {/* Footer / Contact */}
      <footer className="bg-gradient-pastel mt-20 pt-20 pb-10 px-6 rounded-t-[3rem]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 mb-16">
          <div>
            <h3 className="text-3xl font-script text-white mb-4">HolyMoly</h3>
            <p className="text-white/80">Your dreamy crochet café.</p>
          </div>
          <div>
            <h4 className="text-xl font-bold text-white mb-4">Contact Us</h4>
            <div className="flex flex-col gap-3 text-white/90">
              <a href="tel:9900627235" className="flex items-center gap-2 hover:text-white transition-colors"><Phone size={18} /> 9900627235</a>
              <a href="https://instagram.com/o_o.holymoly" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white transition-colors">
                <Camera size={18} /> @o_o.holymoly
              </a>
            </div>
          </div>
          <div>
            <h4 className="text-xl font-bold text-white mb-4">Follow Along</h4>
            <div className="flex gap-4">
              <a href="https://instagram.com/o_o.holymoly" target="_blank" rel="noopener noreferrer" className="bg-white/20 p-3 rounded-full hover:bg-white/40 transition-colors text-white"><Camera size={20} /></a>
              <a href="#" className="bg-white/20 p-3 rounded-full hover:bg-white/40 transition-colors text-white"><Heart size={20} /></a>
            </div>
          </div>
        </div>
        <div className="text-center text-white/60 text-sm border-t border-white/20 pt-8 flex items-center justify-center gap-2">
          Made with love <Heart size={14} fill="currentColor" className="animate-pulse text-[var(--color-pink-dark)]" /> by HolyMoly © 2026
        </div>
      </footer>
    </div>
  );
}
