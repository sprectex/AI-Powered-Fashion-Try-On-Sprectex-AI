import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { HiCheck } from "react-icons/hi2";

const OrderConfirmation = () => {
  const [orderId, setOrderId] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");

  useEffect(() => {
    // Generate Random Order ID
    setOrderId("LM-" + Math.random().toString(36).substr(2, 9).toUpperCase());
    
    // Set Estimated Date (7 days from now)
    const date = new Date();
    date.setDate(date.getDate() + 7);
    setDeliveryDate(date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }));
    
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-[#f2e8da] min-h-screen flex flex-col items-center justify-center px-6 py-24">
      <div className="max-w-2xl w-full text-center">
        {/* Subtle Step/Status Header */}
        <span className="text-[10px] font-bold tracking-[0.5em] text-black/40 uppercase mb-8 block">
          Transaction Successful
        </span>
        
        {/* Main Title - Matching Cart Page Style */}
        <h1 className="text-6xl md:text-8xl font-serif text-black mb-8 leading-tight tracking-tighter">
          Thank <span className="italic font-light text-black/70">You.</span>
        </h1>
        
        {/* Animated Checkmark with Theme-consistent background */}
        <div className="mb-12 inline-block p-6 bg-[#ebe1d1] rounded-full border border-black/5">
          <HiCheck className="w-10 h-10 text-black/80" />
        </div>

        <p className="text-black/50 tracking-[0.2em] uppercase text-[10px] font-bold mb-16 max-w-sm mx-auto leading-loose">
          Your order has been confirmed and is being prepared with care in our atelier.
        </p>

        {/* Info Card - Matching Cart Summary Style */}
        <div className="bg-[#ebe1d1]/50 border border-black/5 p-12 mb-16 space-y-10">
          <div className="border-b border-black/10 pb-8">
            <p className="text-[10px] font-bold uppercase tracking-widest text-black/30 mb-4">Order Reference</p>
            <p className="text-3xl font-mono tracking-tighter text-black">{orderId}</p>
          </div>
          
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-black/30 mb-4">Estimated Arrival</p>
            <p className="text-2xl font-serif italic text-black/80">{deliveryDate}</p>
          </div>
        </div>

        {/* Action Link - Matching "Continue Shopping" from Cart */}
        <div className="flex justify-center">
          <Link 
            to="/shop" 
            className="text-[11px] font-bold tracking-[0.4em] uppercase border-b-2 border-black pb-2 hover:opacity-50 transition-all duration-300"
          >
            Return to Atelier
          </Link>
        </div>
        
        <p className="mt-12 text-[9px] text-black/30 uppercase tracking-[0.3em]">
          A confirmation email has been sent to your inbox.
        </p>
      </div>
    </div>
  );
};

export default OrderConfirmation;