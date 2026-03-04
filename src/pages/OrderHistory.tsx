import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { HiOutlineArchiveBox, HiOutlineArrowRight } from "react-icons/hi2";

const OrderHistory = () => {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    // Browser se data fetch karein
    const history = JSON.parse(localStorage.getItem("lamsah_orders") || "[]");
    setOrders(history);
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-[#f2e8da] min-h-screen py-24">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        {/* Header */}
        <div className="mb-16">
          <span className="text-[10px] font-bold tracking-[0.5em] text-black/40 uppercase mb-4 block">
            Guest Archive
          </span>
          <h1 className="text-5xl md:text-7xl font-serif text-black leading-tight tracking-tighter">
            Order <span className="italic font-light text-black/70">History</span>
          </h1>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-32 border border-black/5 bg-[#ebe1d1]/30">
            <HiOutlineArchiveBox className="mx-auto text-4xl text-black/20 mb-6" />
            <p className="font-serif text-xl text-black/60 mb-8">Your order archive is currently empty.</p>
            <Link 
              to="/shop" 
              className="text-[11px] font-bold tracking-[0.4em] uppercase border-b-2 border-black pb-2 hover:opacity-50 transition-all"
            >
              Discover Collection
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            {orders.map((order) => (
              <div key={order.id} className="bg-[#ebe1d1]/50 border border-black/5 p-8 md:p-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Order Meta Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 border-b border-black/10 pb-10">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-black/30 mb-2">Reference</p>
                    <p className="font-mono text-lg text-black">{order.id}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-black/30 mb-2">Placed On</p>
                    <p className="font-serif italic text-lg text-black">{order.date}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-black/30 mb-2">Total Value</p>
                    <p className="text-2xl font-serif text-black">${order.total}</p>
                  </div>
                </div>

                {/* Product Thumbnails */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                  {order.products.map((item: any) => (
                    <div key={item.id} className="group cursor-pointer">
                      <div className="aspect-[3/4] overflow-hidden bg-white/50 mb-3 border border-black/5">
                        <img 
                          src={item.image.startsWith('/assets/') ? item.image : `/assets/${item.image}`} 
                          alt={item.title}
                          className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110"
                        />
                      </div>
                      <h4 className="text-[10px] font-bold uppercase tracking-tight truncate text-black/80">{item.title}</h4>
                      <div className="flex justify-between mt-1">
                        <p className="text-[9px] text-black/40 uppercase tracking-widest font-bold">Qty: {item.quantity}</p>
                        <p className="text-[9px] text-black/40 uppercase font-bold">${item.price}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-10 flex justify-end">
                  <button className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 hover:text-black transition-colors">
                    View Details <HiOutlineArrowRight />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;