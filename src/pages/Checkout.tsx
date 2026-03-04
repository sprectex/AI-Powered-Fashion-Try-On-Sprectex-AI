import { useState } from "react";
import { HiCreditCard, HiTruck, HiOutlineTrash } from "react-icons/hi2";
import { useAppDispatch, useAppSelector } from "../hooks";
import { removeProductFromTheCart } from "../features/cart/cartSlice";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { checkCheckoutFormData } from "../utils/checkCheckoutFormData";

const Checkout = () => {
  const { productsInCart, subtotal } = useAppSelector((state) => state.cart);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState("credit-card");
  const [loading, setLoading] = useState(false);

  const handleCheckoutSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData);

    const checkoutData = {
      data,
      products: productsInCart,
      subtotal: subtotal,
      paymentMethod,
    };

    if (!checkCheckoutFormData(checkoutData)) {
      setLoading(false);
      return;
    }

    // --- Order History Saving Logic ---
    const newOrder = {
      id: "LM-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
      date: new Date().toLocaleDateString("en-US", { 
        month: "long", 
        day: "numeric", 
        year: "numeric" 
      }),
      total: (subtotal + 5).toFixed(2),
      products: productsInCart,
      status: "Confirmed",
      shippingDetails: {
        name: `${data.firstName} ${data.lastName}`,
        address: data.address,
        city: data.city
      }
    };

    // Get existing orders from localStorage or start fresh
    const existingOrders = JSON.parse(localStorage.getItem("lamsah_orders") || "[]");
    
    // Save new order to the top of the list
    localStorage.setItem("lamsah_orders", JSON.stringify([newOrder, ...existingOrders]));
    // ---------------------------------

    toast.success("Placing your order...");
    
    setTimeout(() => {
      navigate("/order-confirmation");
      setLoading(false);
    }, 1200);
  };

  const inputClass = "w-full border-b border-black/20 py-4 outline-none focus:border-black transition-all text-sm bg-transparent placeholder:text-black/30 placeholder:uppercase placeholder:tracking-widest placeholder:text-[10px]";

  return (
    <div className="bg-[#f2e8da] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-24">
        {/* Header Section */}
        <div className="mb-16">
          <span className="text-[10px] font-bold tracking-[0.5em] text-black/40 uppercase mb-4 block">
            Checkout Process
          </span>
          <h1 className="text-5xl md:text-7xl font-serif text-black leading-tight tracking-tighter">
            Shipping & <span className="italic font-light text-black/70">Payment</span>
          </h1>
        </div>

        <form onSubmit={handleCheckoutSubmit} className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-16">
          
          {/* Left Side: Form */}
          <div className="lg:col-span-7 space-y-16">
            <section>
              <h2 className="text-2xl font-serif text-black mb-8">Delivery Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
                <div className="md:col-span-2">
                  <input name="emailAddress" type="email" placeholder="Email Address" className={inputClass} required />
                </div>
                <input name="firstName" placeholder="First Name" className={inputClass} required />
                <input name="lastName" placeholder="Last Name" className={inputClass} required />
                <div className="md:col-span-2">
                  <input name="address" placeholder="Shipping Address" className={inputClass} required />
                </div>
                <input name="city" placeholder="City" className={inputClass} required />
                <input name="phone" placeholder="Phone Number" className={inputClass} required />
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-serif text-black mb-8">Payment Method</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button 
                  type="button" 
                  onClick={() => setPaymentMethod("credit-card")} 
                  className={`flex items-center justify-between p-6 border transition-all ${paymentMethod === "credit-card" ? "border-black bg-white" : "border-black/10 bg-[#ebe1d1]/50 text-black/40"}`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-widest">Credit Card</span>
                  <HiCreditCard className="text-2xl" />
                </button>

                <button 
                  type="button" 
                  onClick={() => setPaymentMethod("cod")} 
                  className={`flex items-center justify-between p-6 border transition-all ${paymentMethod === "cod" ? "border-black bg-white" : "border-black/10 bg-[#ebe1d1]/50 text-black/40"}`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-widest">Cash on Delivery</span>
                  <HiTruck className="text-2xl" />
                </button>
              </div>

              {paymentMethod === "credit-card" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 p-8 bg-white/30 border border-black/5 animate-in fade-in duration-500">
                  <div className="md:col-span-2">
                    <input name="cardNumber" placeholder="Card Number" className={inputClass} />
                  </div>
                  <input name="expirationDate" placeholder="MM / YY" className={inputClass} />
                  <input name="cvc" placeholder="CVC" className={inputClass} />
                </div>
              )}
            </section>
          </div>

          {/* Right Side: Order Summary */}
          <div className="mt-16 lg:col-span-5 lg:mt-0">
            <div className="bg-[#ebe1d1]/50 border border-black/5 p-8 md:p-12 sticky top-24">
              <h2 className="text-2xl font-serif text-black mb-8">Order Summary</h2>
              
              <div className="space-y-6 mb-10 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {productsInCart.map((item) => (
                  <div key={item.id} className="flex gap-4 pb-6 border-b border-black/5 last:border-0">
                    <img src={item.image.startsWith('/assets/') ? item.image : `/assets/${item.image}`} className="w-20 h-24 object-cover grayscale" />
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <h4 className="text-[11px] font-bold uppercase tracking-widest">{item.title}</h4>
                        <button type="button" onClick={() => dispatch(removeProductFromTheCart({id: item.id}))}>
                          <HiOutlineTrash className="text-black/30 hover:text-black" />
                        </button>
                      </div>
                      <div className="flex justify-between items-end">
                        <p className="text-[10px] text-black/40 uppercase tracking-tighter">{item.size} / {item.color}</p>
                        <p className="text-sm font-light text-black">${item.price}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <dl className="space-y-6 border-t border-black/10 pt-8">
                <div className="flex items-center justify-between">
                  <dt className="text-[11px] font-bold uppercase tracking-[0.2em] text-black/50">Subtotal</dt>
                  <dd className="text-lg font-light text-black">${subtotal}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[11px] font-bold uppercase tracking-[0.2em] text-black/50">Shipping</dt>
                  <dd className="text-lg font-light text-black">$5.00</dd>
                </div>
                <div className="flex items-center justify-between border-t-2 border-black pt-6">
                  <dt className="text-base font-bold uppercase tracking-[0.3em] text-black">Total</dt>
                  <dd className="text-2xl font-serif text-black">${(subtotal + 5).toFixed(2)}</dd>
                </div>
              </dl>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-black text-white py-6 mt-10 text-[11px] font-bold uppercase tracking-[0.4em] hover:bg-neutral-800 transition-all disabled:opacity-50"
              >
                {loading ? "Processing..." : "Confirm & Pay"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;