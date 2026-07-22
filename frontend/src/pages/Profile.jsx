import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout.jsx';
import { useAuthStore } from '../store/authStore.js';
import { updateProfileRequest } from '../api/auth.api.js';

export default function Profile() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', avatar: user?.avatar || '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    try {
      const { data } = await updateProfileRequest(form);
      updateUser(data.data.user);
      setMessage('Profile updated successfully');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <h1 className="text-xl font-semibold text-gray-900 mb-6">My Profile</h1>

      <div className="max-w-md bg-white border border-gray-200 rounded-xl p-6">
        <p className="text-sm text-gray-500 mb-4">
          Email: <span className="text-gray-900">{user?.email}</span> &middot; Role:{' '}
          <span className="text-gray-900 capitalize">{user?.role}</span>
        </p>

        <form onSubmit={onSubmit} className="space-y-4">
          {message && <p className="text-sm text-green-700 bg-green-50 rounded-md px-3 py-2">{message}</p>}
          {error && <p className="text-sm text-red-600 bg-red-50 rounded-md px-3 py-2">{error}</p>}

          <div>
            <label className="text-sm font-medium text-gray-700">Name</label>
            <input
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Phone</label>
            <input
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Avatar URL</label>
            <input
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={form.avatar}
              onChange={(e) => setForm({ ...form, avatar: e.target.value })}
            />
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-md p-3 text-xs text-gray-500">
            To link Telegram notifications, message our bot with <code>/start</code> and follow the instructions
            shown there — it will provide your Telegram ID to attach to this account.
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white rounded-md py-2 text-sm font-medium transition"
          >
            {loading ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      </div>
    </MainLayout>
  );
}
