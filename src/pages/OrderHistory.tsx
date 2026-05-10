import { useState } from "react";
import { Link } from "react-router-dom";
import { HiOutlineArchiveBox, HiOutlineArrowRight, HiMagnifyingGlass } from "react-icons/hi2";
import { motion, AnimatePresence } from "framer-motion";
import customFetch from "../axios/custom";

const OrderHistory = () => {
  const [emailInput, setEmailInput] = useState("");
  const [filteredOrders, setFilteredOrders] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = emailInput.toLowerCase().trim();

    let apiOrders: any[] = [];
    try {
      const { data } = await customFetch.get("/orders", { params: { email } });
      if (Array.isArray(data)) apiOrders = data;
    } catch {
      /* fall back to browser-only orders */
    }

    let localOrders: any[] = [];
    try {
      localOrders = JSON.parse(localStorage.getItem("lamsah_orders") || "[]");
    } catch {
      localOrders = [];
    }
    const localMatch = localOrders.filter(
      (order: any) => String(order.userEmail ?? "").toLowerCase() === email
    );

    const byId = new Map<string, any>();
    for (const o of localMatch) byId.set(String(o.id), o);
    for (const o of apiOrders) byId.set(String(o.id), o);

    const merged = [...byId.values()].sort(
      (a, b) => new Date(b.orderDate || 0).getTime() - new Date(a.orderDate || 0).getTime()
    );

    setFilteredOrders(merged);
    setHasSearched(true);
    window.scrollTo(0, 0);
  };

  return (
    <div className="bg-[#f2e8da] min-h-screen py-24">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        
        {/* Page Header */}
        <div className="mb-16">
          <span className="text-[10px] font-bold tracking-[0.5em] text-black/40 uppercase mb-4 block">
            Guest Order Retrieval
          </span>
          <h1 className="text-5xl md:text-7xl font-serif text-black leading-tight tracking-tighter">
            Order <span className="italic font-light text-black/70">Archive</span>
          </h1>
        </div>

        {/* Email Credentials Form */}
        <div className="max-w-xl mb-24">
          <p className="text-sm text-black/60 mb-8 font-serif italic leading-relaxed">
            As a guest user, please provide the email address used during your purchase to retrieve your personalized order history.
          </p>
          <form onSubmit={handleSearch} className="relative group">
            <input 
              type="email" 
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="ENTER YOUR EMAIL ADDRESS" 
              className="w-full bg-transparent border-b-2 border-black/10 py-6 outline-none focus:border-black transition-all text-xs font-bold tracking-[0.3em] uppercase placeholder:text-black/20"
            />
            <button 
              type="submit" 
              className="absolute right-0 top-1/2 -translate-y-1/2 p-3 bg-black text-white hover:bg-neutral-800 transition-colors"
            >
              <HiMagnifyingGlass className="text-xl" />
            </button>
          </form>
        </div>

        <AnimatePresence mode="wait">
          {!hasSearched ? (
            /* State: Before Searching */
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="text-center py-32 border border-black/5 bg-[#ebe1d1]/30 italic font-serif text-black/30"
            >
              Enter credentials above to view your collection history.
            </motion.div>
          ) : filteredOrders.length === 0 ? (
            /* State: No Orders Found */
            <motion.div 
              key="not-found"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-32 border border-black/5 bg-[#ebe1d1]/30"
            >
              <HiOutlineArchiveBox className="mx-auto text-4xl text-black/20 mb-6" />
              <p className="font-serif text-xl text-black/60 mb-8">No records found for this address.</p>
              <Link to="/shop" className="text-[11px] font-bold tracking-[0.4em] uppercase border-b-2 border-black pb-2 hover:opacity-50 transition-all">
                Continue Shopping
              </Link>
            </motion.div>
          ) : (
            /* State: Displaying Filtered Orders */
            <motion.div 
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-20"
            >
              {filteredOrders.map((order, index) => (
                <div key={order.id || index} className="group">
                  {/* Order Meta Header */}
                  <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-6">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-black/30 mb-2">Order Reference</p>
                      <p className="font-mono text-xl text-black">#{order.id}</p>
                      {order.status ? (
                        <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-black/50">
                          Status: {String(order.status)}
                        </p>
                      ) : null}
                    </div>
                    <div className="text-left md:text-right">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-black/30 mb-2">Date & Value</p>
                      <p className="font-serif text-lg text-black">
                        {new Date(order.orderDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} - ${order.total ?? order.subtotal}
                      </p>
                    </div>
                  </div>

                  {/* Product Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-8 pb-16 border-b border-black/10">
                    {order.products?.map((item: any, idx: number) => (
                      <div key={`${order.id}-${idx}`} className="group/item cursor-pointer">
                        <div className="aspect-[3/4] overflow-hidden bg-white/50 mb-4 border border-black/5">
                          <img 
                            src={item.image?.startsWith('/assets/') ? item.image : `/assets/${item.image}`} 
                            alt={item.title}
                            className="w-full h-full object-cover grayscale group-hover/item:grayscale-0 transition-all duration-1000 group-hover/item:scale-110"
                          />
                        </div>
                        <h4 className="text-[10px] font-bold uppercase tracking-tight truncate text-black">{item.title}</h4>
                        <p className="text-[9px] text-black/40 mt-1 uppercase tracking-widest font-bold">Qty: {item.quantity} - ${item.price}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              
              <div className="pt-10 flex justify-center">
                <button 
                  onClick={() => {setHasSearched(false); setEmailInput("");}} 
                  className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 hover:text-black transition-colors flex items-center gap-2"
                >
                  Clear Search and Exit Archive <HiOutlineArrowRight />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default OrderHistory;