import {
  HiXMark as XMarkIcon,
  HiQuestionMarkCircle as QuestionMarkCircleIcon,
} from "react-icons/hi2"; // Removed unused CheckIcon
import { useAppDispatch, useAppSelector } from "../hooks";
import { Link } from "react-router-dom";
import {
  removeProductFromTheCart,
  updateProductQuantity,
} from "../features/cart/cartSlice";
import toast from "react-hot-toast";
import { isLowStock } from "../utils/stock";

const Cart = () => {
  const { productsInCart, subtotal } = useAppSelector((state) => state.cart);
  const dispatch = useAppDispatch();

  return (
    <div className="bg-[#f2e8da] min-h-screen">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 py-24">
        {/* Header Section */}
        <div className="mb-16">
          <span className="text-[10px] font-bold tracking-[0.5em] text-black/40 uppercase mb-4 block">
            Your Selection
          </span>
          <h1 className="text-5xl md:text-7xl font-serif text-black leading-tight tracking-tighter">
            Shopping <span className="italic font-light text-black/70">Bag</span>
          </h1>
        </div>

        {productsInCart.length === 0 ? (
          <div className="text-center py-20 bg-[#ebe1d1]/50 rounded-sm border border-black/5">
            <p className="font-serif text-2xl text-black/60 mb-8">Your bag is currently empty.</p>
            <Link 
              to="/shop" 
              className="text-[11px] font-bold tracking-[0.4em] uppercase border-b-2 border-black pb-2 hover:opacity-50 transition-all"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <form className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-16">
            {/* Items List */}
            <section className="lg:col-span-7">
              <ul role="list" className="divide-y divide-black/5 border-t border-black/10">
                {productsInCart.map((product) => (
                  <li key={product.id} className="flex py-10">
                    <div className="flex-shrink-0 bg-[#ebe1d1] overflow-hidden rounded-sm">
                      <img
                        src={product.image.startsWith('/assets/') ? product.image : `/assets/${product.image}`}
                        alt={product.title}
                        loading="lazy"
                        decoding="async"
                        className="h-32 w-24 md:h-48 md:w-36 object-cover object-center transition-transform duration-700 hover:scale-105"
                      />
                    </div>

                    <div className="ml-6 flex flex-1 flex-col justify-between">
                      <div className="relative">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-xl md:text-2xl font-serif">
                              <Link
                                to={`/quick-try-on?productId=${encodeURIComponent(String(product.id))}`}
                                className="text-black hover:text-black/70"
                              >
                                {product.title}
                              </Link>
                            </h3>
                            <p className="mt-1 text-[10px] font-bold text-black/30 tracking-widest uppercase">
                              {product.category || "COLLECTION"}
                            </p>
                          </div>
                          <p className="text-lg font-light text-black">${product.price}</p>
                        </div>

                        <div className="mt-6 flex items-center gap-6">
                          <div className="flex items-center border border-black/10 bg-white/50 px-3 py-1">
                            <label htmlFor={`quantity-${product.id}`} className="text-[10px] font-bold uppercase tracking-tighter mr-3">Qty</label>
                            <input
                              type="number"
                              id={`quantity-${product.id}`}
                              min="1"
                              max={product.stockQty ?? undefined}
                              className="w-10 bg-transparent text-sm focus:outline-none"
                              value={product?.quantity}
                              onChange={(e) => {
                                dispatch(updateProductQuantity({
                                  id: product?.id,
                                  quantity: Math.max(1, parseInt(e.target.value) || 1),
                                }));
                              }}
                            />
                          </div>

                          <button
                            type="button"
                            className="text-[10px] font-bold uppercase tracking-widest text-red-800/60 hover:text-red-800 transition-colors flex items-center gap-1"
                            onClick={() => {
                              dispatch(removeProductFromTheCart({ id: product?.id }));
                              toast.error("Removed from bag");
                            }}
                          >
                            <XMarkIcon className="h-4 w-4" /> Remove
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {product?.stock ? (
                          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-green-600">
                            <div className="h-1.5 w-1.5 rounded-full bg-green-600" /> In Stock
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-red-500">
                            <div className="h-1.5 w-1.5 rounded-full bg-red-500" /> Out of Stock
                          </div>
                        )}
                        {typeof product.stockQty === "number" && isLowStock(product.stockQty) ? (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                            Only {product.stockQty} left
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* Order Summary */}
            <section className="mt-16 lg:col-span-5 lg:mt-0">
              <div className="bg-[#ebe1d1]/50 border border-black/5 p-8 md:p-12 sticky top-24">
                <h2 className="text-2xl font-serif text-black mb-8">Summary</h2>

                <dl className="space-y-6">
                  <div className="flex items-center justify-between">
                    <dt className="text-[11px] font-bold uppercase tracking-[0.2em] text-black/50">Subtotal</dt>
                    <dd className="text-lg font-light text-black">${subtotal}</dd>
                  </div>
                  
                  <div className="flex items-center justify-between border-t border-black/10 pt-6">
                    <dt className="flex items-center text-[11px] font-bold uppercase tracking-[0.2em] text-black/50">
                      <span>Shipping</span>
                      <QuestionMarkCircleIcon className="ml-2 h-4 w-4 text-black/20" />
                    </dt>
                    <dd className="text-lg font-light text-black">${subtotal === 0 ? 0 : "5.00"}</dd>
                  </div>

                  <div className="flex items-center justify-between border-t border-black/10 pt-6">
                    <dt className="text-[11px] font-bold uppercase tracking-[0.2em] text-black/50">Tax Estimate</dt>
                    <dd className="text-lg font-light text-black">${(subtotal * 0.05).toFixed(2)}</dd>
                  </div>

                  <div className="flex items-center justify-between border-t-2 border-black pt-6">
                    <dt className="text-base font-bold uppercase tracking-[0.3em] text-black">Total</dt>
                    <dd className="text-2xl font-serif text-black">
                      ${subtotal === 0 ? 0 : (subtotal + subtotal * 0.05 + 5).toFixed(2)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-10">
                  <Link
                    to="/checkout"
                    className="group relative flex w-full items-center justify-center bg-black py-6 px-8 text-[11px] font-bold uppercase tracking-[0.4em] text-white transition-all hover:bg-neutral-800"
                  >
                    Proceed to Checkout
                  </Link>
                  <p className="mt-4 text-center text-[9px] text-black/40 uppercase tracking-widest">
                    Complimentary shipping on orders over $500
                  </p>
                </div>
              </div>
            </section>
          </form>
        )}
      </div>
    </div>
  );
};

export default Cart;