import React from 'react';

export default function ProductCard({ product, onOrder }) {
  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white flex flex-col gap-2">
      <div className="h-32 bg-gray-100 rounded-md flex items-center justify-center text-gray-400 text-sm">
        {product.image ? (
          <img src={product.image} alt={product.title} className="h-full w-full object-cover rounded-md" />
        ) : (
          'No image'
        )}
      </div>
      <h3 className="font-medium text-gray-900">{product.title}</h3>
      <p className="text-sm text-gray-500 line-clamp-2">{product.description}</p>
      <div className="flex items-center justify-between mt-auto pt-2">
        <span className="font-semibold text-brand-700">${product.price}</span>
        <button
          onClick={() => onOrder(product)}
          disabled={product.stock < 1}
          className="text-xs bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white rounded-md px-3 py-1.5"
        >
          {product.stock < 1 ? 'Out of stock' : 'Order'}
        </button>
      </div>
    </div>
  );
}
