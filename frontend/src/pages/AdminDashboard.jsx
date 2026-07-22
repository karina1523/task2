import React, { useEffect, useState } from 'react';
import MainLayout from '../layouts/MainLayout.jsx';
import Loader from '../components/Loader.jsx';
import {
  getProductsRequest,
  createProductRequest,
  deleteProductRequest,
} from '../api/product.api.js';
import { getAllOrdersRequest, updateOrderStatusRequest } from '../api/order.api.js';
import {
  getAllUsersRequest,
  updateUserRoleRequest,
  toggleUserStatusRequest,
} from '../api/admin.api.js';

const TABS = ['Products', 'Orders', 'Users'];

export default function AdminDashboard() {
  const [tab, setTab] = useState('Products');
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [newProduct, setNewProduct] = useState({ title: '', description: '', price: '', stock: '' });
  const [error, setError] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [p, o, u] = await Promise.all([
        getProductsRequest({ limit: 50 }),
        getAllOrdersRequest({ limit: 50 }),
        getAllUsersRequest({ limit: 50 }),
      ]);
      setProducts(p.data.data.products);
      setOrders(o.data.data.orders);
      setUsers(u.data.data.users);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createProductRequest({
        ...newProduct,
        price: parseFloat(newProduct.price),
        stock: parseInt(newProduct.stock, 10),
      });
      setNewProduct({ title: '', description: '', price: '', stock: '' });
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create product');
    }
  };

  const handleDeleteProduct = async (id) => {
    await deleteProductRequest(id);
    loadAll();
  };

  const handleOrderStatus = async (id, status) => {
    await updateOrderStatusRequest(id, status);
    loadAll();
  };

  const handleRoleChange = async (id, role) => {
    await updateUserRoleRequest(id, role);
    loadAll();
  };

  const handleToggleStatus = async (id) => {
    await toggleUserStatusRequest(id);
    loadAll();
  };

  if (loading) return <Loader full />;

  return (
    <MainLayout>
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Admin Dashboard</h1>

      <div className="flex gap-2 border-b border-gray-200 mb-6">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
              tab === t ? 'border-brand-600 text-brand-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Products' && (
        <div>
          <form onSubmit={handleCreateProduct} className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-white border border-gray-200 rounded-lg p-4 mb-6">
            {error && <p className="sm:col-span-4 text-sm text-red-600">{error}</p>}
            <input required placeholder="Title" className="rounded-md border border-gray-300 px-3 py-2 text-sm" value={newProduct.title} onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })} />
            <input required placeholder="Description" className="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} />
            <input required type="number" step="0.01" placeholder="Price" className="rounded-md border border-gray-300 px-3 py-2 text-sm" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} />
            <input required type="number" placeholder="Stock" className="rounded-md border border-gray-300 px-3 py-2 text-sm" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} />
            <button type="submit" className="sm:col-span-1 bg-brand-600 hover:bg-brand-700 text-white rounded-md py-2 text-sm font-medium">Add Product</button>
          </form>

          <div className="space-y-2">
            {products.map((p) => (
              <div key={p._id} className="flex items-center justify-between bg-white border border-gray-200 rounded-lg p-3">
                <div>
                  <p className="text-sm font-medium">{p.title}</p>
                  <p className="text-xs text-gray-500">${p.price} &middot; stock {p.stock}</p>
                </div>
                <button onClick={() => handleDeleteProduct(p._id)} className="text-xs text-red-600 hover:text-red-700">Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'Orders' && (
        <div className="space-y-2">
          {orders.map((o) => (
            <div key={o._id} className="bg-white border border-gray-200 rounded-lg p-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">#{o._id.slice(-6)} &middot; {o.user?.name}</p>
                <p className="text-xs text-gray-500">{o.items.map((i) => `${i.title} x${i.quantity}`).join(', ')} — ${o.totalPrice.toFixed(2)}</p>
              </div>
              <select
                value={o.status}
                onChange={(e) => handleOrderStatus(o._id, e.target.value)}
                className="text-xs border border-gray-300 rounded-md px-2 py-1"
              >
                {['pending', 'confirmed', 'shipped', 'completed', 'cancelled'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === 'Users' && (
        <div className="space-y-2">
          {users.map((u) => (
            <div key={u.id} className="bg-white border border-gray-200 rounded-lg p-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{u.name}</p>
                <p className="text-xs text-gray-500">{u.email} &middot; {u.isActive ? 'active' : 'deactivated'}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={u.role}
                  onChange={(e) => handleRoleChange(u.id, e.target.value)}
                  className="text-xs border border-gray-300 rounded-md px-2 py-1"
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>
                <button onClick={() => handleToggleStatus(u.id)} className="text-xs text-gray-600 hover:text-gray-800">
                  {u.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </MainLayout>
  );
}
