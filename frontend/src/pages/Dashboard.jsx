import React, { useEffect, useState } from 'react';
import MainLayout from '../layouts/MainLayout.jsx';
import Loader from '../components/Loader.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { getProductsRequest } from '../api/product.api.js';
import { createOrderRequest, getMyOrdersRequest } from '../api/order.api.js';
import { useAuthStore } from '../store/authStore.js';

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [productsRes, ordersRes] = await Promise.all([
        getProductsRequest({ limit: 8 }),
        getMyOrdersRequest(),
      ]);
      setProducts(productsRes.data.data.products);
      setOrders(ordersRes.data.data.orders);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOrder = async (product) => {
    setMessage('');
    try {
      await createOrderRequest({ items: [{ product: product._id, quantity: 1 }] });
      setMessage(`Order placed for "${product.title}"`);
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to place order');
    }
  };

  if (loading) return <Loader full />;

  return (
    <MainLayout>
      <h1 className="text-xl font-semibold text-gray-900">Welcome, {user?.name}</h1>
      {message && <p className="mt-3 text-sm text-brand-700 bg-brand-50 rounded-md px-3 py-2">{message}</p>}

      <section className="mt-8">
        <h2 className="text-lg font-medium text-gray-900 mb-3">Available Products</h2>
        {products.length === 0 ? (
          <p className="text-sm text-gray-500">No products yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} onOrder={handleOrder} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-medium text-gray-900 mb-3">My Orders</h2>
        {orders.length === 0 ? (
          <p className="text-sm text-gray-500">You haven't placed any orders yet.</p>
        ) : (
          <div className="space-y-2">
            {orders.map((o) => (
              <div key={o._id} className="border border-gray-200 rounded-lg p-3 flex items-center justify-between bg-white">
                <div>
                  <p className="text-sm font-medium">#{o._id.slice(-6)}</p>
                  <p className="text-xs text-gray-500">{o.items.map((i) => `${i.title} x${i.quantity}`).join(', ')}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">${o.totalPrice.toFixed(2)}</p>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 capitalize">{o.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </MainLayout>
  );
}
