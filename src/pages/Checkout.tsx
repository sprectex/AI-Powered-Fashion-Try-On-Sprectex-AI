import React, { useState } from "react";
import { useAppSelector, useAppDispatch } from "../hooks";
import { clearCart, type CartProduct } from "../features/cart/cartSlice";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import customFetch from "../axios/custom";
import { getAvailableStock } from "../utils/stock";
import type { StoredOrder } from "../utils/lamsahOrders";

type ApiProduct = {
  id: string | number;
  stock?: number | boolean;
  is_active?: boolean;
};

async function validateCheckoutStock(products: CartProduct[]): Promise<string | null> {
  for (const item of products) {
    try {
      const { data } = await customFetch.get<ApiProduct>(
        `/products/${encodeURIComponent(String(item.id))}`
      );
      const avail = getAvailableStock(data);
      if (avail === 0) return `"${item.title}" is out of stock. Remove it or update quantities.`;
      if (avail !== null && item.quantity > avail) {
        return `Only ${avail} left for "${item.title}". Update your bag and try again.`;
      }
    } catch {
      /* offline or static catalogue: skip strict check */
    }
  }
  return null;
}

async function decrementCatalogStock(products: CartProduct[]) {
  for (const item of products) {
    try {
      const { data } = await customFetch.get<ApiProduct>(
        `/products/${encodeURIComponent(String(item.id))}`
      );
      if (typeof data.stock === "number" && Number.isFinite(data.stock)) {
        const next = Math.max(0, Math.floor(data.stock) - item.quantity);
        await customFetch.patch(`/products/${encodeURIComponent(String(item.id))}`, { stock: next });
      }
    } catch {
      /* ignore */
    }
  }
}

const Checkout = () => {
  const { productsInCart, subtotal } = useAppSelector((state) => state.cart);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    emailAddress: "",
    address: "",
    city: "",
    // Bank/Card Details
    accountNumber: "",
    expiryDate: "",
    cvv: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (productsInCart.length === 0) {
      toast.error("Bag is empty");
      return;
    }

    // Validation for Bank Transfer
    if (paymentMethod === "bank") {
      if (!formData.accountNumber || !formData.cvv || !formData.expiryDate) {
        toast.error("Please fill all payment credentials");
        return;
      }
    }

    const stockErr = await validateCheckoutStock(productsInCart);
    if (stockErr) {
      toast.error(stockErr);
      return;
    }

    const orderId = `LM-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const newOrder: StoredOrder = {
      id: orderId,
      userEmail: formData.emailAddress.toLowerCase(),
      orderDate: new Date().toISOString(),
      products: productsInCart,
      total: subtotal + 10,
      paymentMethod,
      customerDetails: formData,
      status: "pending",
    };

    try {
      await customFetch.post("/orders", newOrder);
      await decrementCatalogStock(productsInCart);

      dispatch(clearCart());
      toast.success("Transaction Securely Processed");
      navigate("/order-confirmation", { state: { orderId: orderId } });
    } catch {
      toast.error("Could not save order. Is the API running (npm run dev:api)?");
    }
  };

  return (
    <div className="bg-[#eceae6] min-h-screen py-24 px-6 lg:px-12">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16">
        
        {/* Left Section: Details & Payment */}
        <div className="lg:col-span-7 space-y-12">
          <h2 className="text-5xl font-serif italic text-black tracking-tighter">Secure Checkout</h2>
          
          <form onSubmit={handleConfirmOrder} className="space-y-10">
            {/* Standard Guest Info */}
            <div className="space-y-6">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.4em] text-black/40">Shipping Archive</h3>
              <div className="grid grid-cols-2 gap-6">
                <input type="text" name="firstName" placeholder="FIRST NAME" required onChange={handleInputChange} className="bg-transparent border-b border-black/10 py-4 outline-none focus:border-black transition-all text-[11px] tracking-widest font-sans" />
                <input type="text" name="lastName" placeholder="LAST NAME" required onChange={handleInputChange} className="bg-transparent border-b border-black/10 py-4 outline-none focus:border-black transition-all text-[11px] tracking-widest font-sans" />
              </div>
              <input type="email" name="emailAddress" placeholder="EMAIL ADDRESS" required onChange={handleInputChange} className="w-full bg-transparent border-b border-black/10 py-4 outline-none focus:border-black transition-all text-[11px] tracking-widest font-sans" />
              <input type="text" name="address" placeholder="STREET ADDRESS" required onChange={handleInputChange} className="w-full bg-transparent border-b border-black/10 py-4 outline-none focus:border-black transition-all text-[11px] tracking-widest font-sans" />
            </div>

            {/* Payment Options */}
            <div className="space-y-6 pt-10 border-t border-black/5">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.4em] text-black/40">Payment Gateway</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className={`p-6 border cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-black bg-black/5' : 'border-black/5'}`}>
                  <input type="radio" name="payment" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="hidden" />
                  <span className="text-[10px] font-bold tracking-widest uppercase">Cash on Delivery</span>
                </label>

                <label className={`p-6 border cursor-pointer transition-all ${paymentMethod === 'bank' ? 'border-black bg-black/5' : 'border-black/5'}`}>
                  <input type="radio" name="payment" checked={paymentMethod === 'bank'} onChange={() => setPaymentMethod('bank')} className="hidden" />
                  <span className="text-[10px] font-bold tracking-widest uppercase">Direct Bank Transfer</span>
                </label>
              </div>

              {/* Secure Bank Transfer Inputs */}
              {paymentMethod === "bank" && (
                <div className="p-10 bg-[#e2dfd8]/80 border border-black/5 space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
                  <div className="flex justify-between items-center border-b border-black/10 pb-4">
                    <h4 className="text-[11px] font-bold uppercase tracking-widest">Transaction Credentials</h4>
                    <div className="flex gap-2">
                        <div className="w-8 h-5 bg-black/10 rounded"></div>
                        <div className="w-8 h-5 bg-black/10 rounded"></div>
                    </div>
                  </div>
                  
                  <input 
                    type="text" name="accountNumber" placeholder="CARD / ACCOUNT NUMBER" required 
                    onChange={handleInputChange}
                    className="w-full bg-transparent border-b border-black/20 py-4 outline-none focus:border-black transition-all text-xs tracking-[0.2em]" 
                  />
                  
                  <div className="grid grid-cols-2 gap-8">
                    <input 
                        type="text" name="expiryDate" placeholder="MM / YY" required 
                        onChange={handleInputChange}
                        className="bg-transparent border-b border-black/20 py-4 outline-none focus:border-black transition-all text-xs tracking-[0.2em]" 
                    />
                    <input 
                        type="password" name="cvv" placeholder="CVV / CVC" required 
                        onChange={handleInputChange}
                        className="bg-transparent border-b border-black/20 py-4 outline-none focus:border-black transition-all text-xs tracking-[0.2em]" 
                    />
                  </div>
                  <p className="text-[9px] text-black/40 italic uppercase tracking-widest">Encrypted and secured by Lamsah Digital Vault</p>
                </div>
              )}
            </div>

            <button type="submit" className="w-full bg-black text-white py-6 text-[11px] font-bold uppercase tracking-[0.5em] hover:bg-neutral-800 transition-all shadow-xl">
              Proceed with Transaction
            </button>
          </form>
        </div>

        {/* Right Section: Summary */}
        <div className="lg:col-span-5">
          <div className="bg-[#e2dfd8]/50 p-10 border border-black/5 sticky top-24">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.4em] mb-10 text-black/40 pb-4 border-b border-black/10">Order Summary</h3>
            <div className="space-y-6 mb-12">
              {productsInCart.map((item) => (
                <div key={item.id} className="flex justify-between text-sm italic font-serif">
                  <span className="text-black/70">{item.title} x {item.quantity}</span>
                  <span>{item.price}</span>
                </div>
              ))}
            </div>
            <div className="pt-8 border-t border-black/10 space-y-4 text-[11px] font-sans font-bold uppercase tracking-widest">
              <div className="flex justify-between text-black/30"><span>Logistics Fee</span><span>$10.00</span></div>
              <div className="flex justify-between text-2xl font-serif text-black pt-4">
                <span className="uppercase text-[11px] tracking-[0.4em]">Total Payable</span>
                <span>${subtotal + 10}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Checkout;