import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import customFetch from "../axios/custom";
import { ORDER_STATUS_OPTIONS, type OrderStatus, type StoredOrder } from "../utils/lamsahOrders";

const AdminOrders = () => {
  const [orders, setOrders] = useState<StoredOrder[]>([]);

  const reload = async () => {
    try {
      const { data } = await customFetch.get<StoredOrder[]>("/orders");
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      setOrders([]);
      toast.error("Could not load orders from API");
    }
  };

  useEffect(() => {
    reload();
  }, []);

  const sorted = useMemo(
    () => [...orders].sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()),
    [orders]
  );

  const onStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await customFetch.patch(`/orders/${encodeURIComponent(orderId)}`, { status });
      await reload();
      toast.success("Order status updated");
    } catch {
      toast.error("Could not update order status");
    }
  };

  return (
    <section className="min-h-screen bg-[#eceae6] px-5 py-10 md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 border-b border-black/10 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-black/40">Admin Panel</p>
            <h1 className="mt-2 text-3xl font-serif md:text-5xl">Orders</h1>
            <p className="mt-2 text-sm text-black/60">
              Orders from PostgreSQL via API ({sorted.length} total).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/admin/products"
              className="rounded-lg border border-black/20 px-3 py-2 text-xs hover:bg-black/5"
            >
              Products
            </Link>
          </div>
        </div>

        {sorted.length === 0 ? (
          <p className="rounded-2xl border border-black/10 bg-white/70 p-8 text-sm text-black/60">
            No orders yet. Complete a checkout in this browser to see them here.
          </p>
        ) : (
          <div className="space-y-4">
            {sorted.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-black/10 bg-white/70 p-5 md:grid md:grid-cols-[1fr_auto] md:gap-6"
              >
                <div>
                  <div className="flex flex-wrap items-baseline gap-3">
                    <p className="font-mono text-lg font-semibold">#{order.id}</p>
                    <span className="text-xs text-black/50">
                      {new Date(order.orderDate).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-black/70">
                    {order.userEmail ?? (order as { data?: { emailAddress?: string } }).data?.emailAddress} ·{" "}
                    {(order.paymentMethod ??
                      (order as { data?: { paymentType?: string } }).data?.paymentType) === "cod"
                      ? "Cash on delivery"
                      : "Bank / other"}{" "}
                    · ${order.total ?? (order as { subtotal?: number }).subtotal}
                  </p>
                  <p className="mt-1 text-xs text-black/50">
                    {order.customerDetails?.firstName} {order.customerDetails?.lastName} ·{" "}
                    {order.customerDetails?.city}
                  </p>
                  <ul className="mt-3 space-y-1 text-xs text-black/60">
                    {order.products?.map((p, i) => (
                      <li key={`${order.id}-${i}`}>
                        {p.title} × {p.quantity}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-4 flex flex-col gap-2 md:mt-0 md:w-48">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-black/40">Status</label>
                  <select
                    value={
                      ORDER_STATUS_OPTIONS.some((o) => o.value === order.status)
                        ? order.status
                        : "pending"
                    }
                    onChange={(e) => onStatusChange(order.id, e.target.value as OrderStatus)}
                    className="rounded-lg border border-black/15 bg-white px-3 py-2 text-sm"
                  >
                    {ORDER_STATUS_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default AdminOrders;
