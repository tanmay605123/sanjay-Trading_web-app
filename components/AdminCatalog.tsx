'use client';

import React, { useState, useEffect } from 'react';
import { Product, ProductCategory } from '@/lib/types';
import { useApp } from '@/lib/store';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Check, 
  X, 
  Boxes, 
  Sparkles, 
  AlertTriangle,
  RefreshCw
} from 'lucide-react';

export default function AdminCatalog() {
  const { showToast } = useApp();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ProductCategory>('All');

  // Add Product Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    hindiName: '',
    category: 'Namkeen',
    packSize: '400g Pouch',
    mrp: 120,
    wholesalePrice: 95,
    casePack: 24,
    stockCartons: 100,
    isAvailable: true,
    hsnCode: '2106 90 99',
    gstRate: 12,
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80',
    description: 'Fresh Haldirams wholesale stock.',
    minOrderQty: 1,
    badge: ''
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.success) {
        setProducts(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = editingProductId ? 'PUT' : 'POST';
      const payload = editingProductId ? { ...formData, id: editingProductId } : formData;

      const res = await fetch('/api/products', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        showToast(editingProductId ? 'Product rates updated!' : 'New Haldiram product added to catalog!');
        setIsAddModalOpen(false);
        setEditingProductId(null);
        fetchProducts();
      }
    } catch (e) {
      console.error(e);
      showToast('Error saving product');
    }
  };

  const handleToggleStock = async (product: Product) => {
    try {
      const updated = { ...product, isAvailable: !product.isAvailable };
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      const data = await res.json();
      if (data.success) {
        showToast(`${product.name} is now ${!product.isAvailable ? 'In Stock' : 'Marked Out of Stock'}`);
        fetchProducts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name} from Haldiram catalog?`)) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast(`${name} deleted from catalog`);
        fetchProducts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const openEdit = (p: Product) => {
    setEditingProductId(p.id);
    setFormData(p);
    setIsAddModalOpen(true);
  };

  const openAdd = () => {
    setEditingProductId(null);
    setFormData({
      name: '',
      hindiName: '',
      category: 'Namkeen',
      packSize: '400g Pouch',
      mrp: 120,
      wholesalePrice: 95,
      casePack: 24,
      stockCartons: 100,
      isAvailable: true,
      hsnCode: '2106 90 99',
      gstRate: 12,
      image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80',
      description: 'Haldirams wholesale product.',
      minOrderQty: 1,
      badge: ''
    });
    setIsAddModalOpen(true);
  };

  const filteredProducts = products.filter(p => {
    if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.packSize.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-red-800 text-amber-300 font-extrabold px-2.5 py-1 rounded-lg text-xs tracking-wider">
              CATALOG ADMIN
            </span>
            <h1 className="text-2xl font-black text-stone-900 tracking-tight">
              Haldiram Catalog & Wholesale Price Control
            </h1>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Add newly launched Haldiram SKUs, adjust wholesale rates/MRP, and update warehouse stock cartons.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={openAdd}
            className="py-2.5 px-4 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-xs flex items-center gap-1.5 shadow transition"
          >
            <Plus className="w-4 h-4" />
            Add Haldiram SKU
          </button>
          <button
            onClick={fetchProducts}
            className="p-2.5 rounded-xl border border-stone-200 hover:bg-stone-100 text-stone-600 transition"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search items to adjust rates or stock..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-stone-200 text-xs sm:text-sm shadow-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as any)}
          className="py-3 px-4 bg-white rounded-2xl border border-stone-200 text-xs font-semibold text-stone-700 shadow-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
        >
          <option value="All">All Categories ({products.length})</option>
          <option value="Namkeen">Namkeen</option>
          <option value="Sweets">Sweets</option>
          <option value="Snacks & Chips">Snacks & Chips</option>
          <option value="Biscuits & Cookies">Biscuits & Cookies</option>
          <option value="Ready-to-Eat">Ready-to-Eat</option>
          <option value="Beverages">Beverages</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-stone-400">Loading catalog items...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center text-stone-400">No products found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-stone-100 border-b border-stone-200 text-stone-700 font-bold uppercase text-[10px]">
                  <th className="py-3 px-4">Item Details</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Case Pack</th>
                  <th className="py-3 px-4 text-right">Wholesale Rate</th>
                  <th className="py-3 px-4 text-right">MRP</th>
                  <th className="py-3 px-4 text-right">Margin %</th>
                  <th className="py-3 px-4 text-center">Godown Stock</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {filteredProducts.map((p) => {
                  const marginPct = Math.round(((p.mrp - p.wholesalePrice) / p.mrp) * 100);

                  return (
                    <tr key={p.id} className="hover:bg-stone-50/70 transition">
                      <td className="py-3.5 px-4 flex items-center gap-3">
                        <img 
                          src={p.image} 
                          alt={p.name} 
                          className="w-11 h-11 rounded-xl object-cover border border-stone-200 bg-stone-100 shrink-0" 
                        />
                        <div>
                          <div className="font-bold text-stone-900">{p.name}</div>
                          <div className="text-[11px] text-stone-500 font-mono">
                            {p.packSize} • HSN: {p.hsnCode} (GST {p.gstRate}%)
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-stone-700">
                        {p.category}
                      </td>

                      <td className="py-3.5 px-4 font-mono text-stone-800">
                        {p.casePack} pcs / carton
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-black text-red-700">
                        ₹{p.wholesalePrice}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono text-stone-400 line-through">
                        ₹{p.mrp}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-700">
                        {marginPct}%
                      </td>

                      <td className="py-3.5 px-4 text-center font-mono font-bold">
                        <span className={p.stockCartons <= 50 ? 'text-amber-600 font-black' : 'text-stone-800'}>
                          {p.stockCartons} Cartons
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggleStock(p)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition ${
                            p.isAvailable
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-red-100 text-red-800 hover:bg-red-200'
                          }`}
                        >
                          {p.isAvailable ? 'In Stock' : 'Out of Stock'}
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => openEdit(p)}
                            className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-stone-700 transition"
                            title="Edit product"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            className="p-1.5 rounded-lg border border-stone-200 hover:bg-red-50 text-red-600 transition"
                            title="Delete SKU"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div 
            className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden border border-stone-200 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-stone-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">
                  {editingProductId ? 'Edit Haldiram SKU & Prices' : 'Add New Haldiram SKU to Catalog'}
                </h3>
                <p className="text-xs text-stone-400">Updates will reflect immediately in retailer order app.</p>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-stone-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block font-bold text-stone-700 mb-1">Product Name (English):</label>
                  <input
                    type="text"
                    required
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Haldiram's Dal Bijoli"
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-semibold focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block font-bold text-stone-700 mb-1">Hindi Name (Optional):</label>
                  <input
                    type="text"
                    value={formData.hindiName || ''}
                    onChange={(e) => setFormData({ ...formData, hindiName: e.target.value })}
                    placeholder="e.g. हल्दीराम दाल बिजौली"
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Category:</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-semibold bg-white"
                  >
                    <option value="Namkeen">Namkeen</option>
                    <option value="Sweets">Sweets</option>
                    <option value="Snacks & Chips">Snacks & Chips</option>
                    <option value="Biscuits & Cookies">Biscuits & Cookies</option>
                    <option value="Ready-to-Eat">Ready-to-Eat</option>
                    <option value="Beverages">Beverages</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Pack Size / Weight:</label>
                  <input
                    type="text"
                    required
                    value={formData.packSize || ''}
                    onChange={(e) => setFormData({ ...formData, packSize: e.target.value })}
                    placeholder="e.g. 400g Pouch"
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Pcs / Carton (Case Pack):</label>
                  <input
                    type="number"
                    required
                    value={formData.casePack || 24}
                    onChange={(e) => setFormData({ ...formData, casePack: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Wholesale Rate (₹):</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={formData.wholesalePrice || 0}
                    onChange={(e) => setFormData({ ...formData, wholesalePrice: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-mono font-black text-red-700"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">MRP (₹):</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={formData.mrp || 0}
                    onChange={(e) => setFormData({ ...formData, mrp: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-mono font-bold text-stone-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Stock in Godown (Cartons):</label>
                  <input
                    type="number"
                    required
                    value={formData.stockCartons || 0}
                    onChange={(e) => setFormData({ ...formData, stockCartons: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">GST Rate (%):</label>
                  <select
                    value={formData.gstRate || 12}
                    onChange={(e) => setFormData({ ...formData, gstRate: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-semibold bg-white"
                  >
                    <option value={5}>5% (Sweets / Basic Foods)</option>
                    <option value={12}>12% (Namkeen / RTC Meals / Chips)</option>
                    <option value={18}>18% (Biscuits & Bakery / Beverages)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Product Badge (Optional):</label>
                  <input
                    type="text"
                    value={formData.badge || ''}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    placeholder="e.g. Bestseller, Festive Special"
                    className="w-full p-2.5 rounded-xl border border-stone-300 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Image URL:</label>
                <input
                  type="text"
                  value={formData.image || ''}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-300 text-[11px] font-mono"
                />
              </div>

              <div className="p-4 bg-stone-50 border-t border-stone-200 flex justify-end gap-2 -mx-6 -mb-6 mt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="py-2 px-4 rounded-xl border border-stone-300 hover:bg-stone-100 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-xs shadow"
                >
                  Save to Haldiram Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
