'use client';

import React, { useState, useEffect } from 'react';
import { Product, ProductCategory } from '@/lib/types';
import { useApp } from '@/lib/store';
import { 
  Search, 
  Filter, 
  Package, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Sparkles, 
  Check, 
  TrendingUp,
  Boxes,
  AlertCircle
} from 'lucide-react';

export default function Catalog() {
  const { addToCart, cart, showToast } = useApp();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<'margin' | 'price-asc' | 'price-desc' | 'popular'>('margin');

  const categories: ProductCategory[] = [
    'All',
    'Namkeen',
    'Sweets',
    'Snacks & Chips',
    'Biscuits & Cookies',
    'Ready-to-Eat',
    'Beverages'
  ];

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

  // Filter & Sort logic
  const filteredProducts = products
    .filter((prod) => {
      if (selectedCategory !== 'All' && prod.category !== selectedCategory) return false;
      if (onlyInStock && (!prod.isAvailable || prod.stockCartons <= 0)) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchName = prod.name.toLowerCase().includes(q);
        const matchHindi = prod.hindiName?.toLowerCase().includes(q);
        const matchCat = prod.category.toLowerCase().includes(q);
        const matchPack = prod.packSize.toLowerCase().includes(q);
        return matchName || matchHindi || matchCat || matchPack;
      }
      return true;
    })
    .sort((a, b) => {
      const marginA = ((a.mrp - a.wholesalePrice) / a.mrp) * 100;
      const marginB = ((b.mrp - b.wholesalePrice) / b.mrp) * 100;

      if (sortBy === 'margin') return marginB - marginA;
      if (sortBy === 'price-asc') return a.wholesalePrice - b.wholesalePrice;
      if (sortBy === 'price-desc') return b.wholesalePrice - a.wholesalePrice;
      if (sortBy === 'popular') return (b.badge ? 1 : 0) - (a.badge ? 1 : 0);
      return 0;
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Banner / Trust bar */}
      <div className="bg-gradient-to-r from-red-900 via-red-800 to-amber-900 text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden border border-red-950">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-amber-400 text-red-950 font-black px-3 py-1 rounded-full text-xs uppercase tracking-wider shadow">
            <Sparkles className="w-3.5 h-3.5" /> Haldiram&apos;s Direct Wholesale Rates
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            Raipur B2B Wholesale Food Catalog
          </h1>
          <p className="text-amber-100 text-xs sm:text-sm font-medium leading-relaxed">
            Order by full cartons or case packs directly from Sanjay Trading Gudhiyari Godown. Next-day free van delivery across all Raipur retail market routes.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-amber-200">
            <span>✓ Genuine Haldiram Sealed Stock</span>
            <span>✓ Up to 28% Retailer Margin</span>
            <span>✓ GST Input Tax Credit Invoices</span>
          </div>
        </div>

        {/* Decorative background circle */}
        <div className="absolute right-[-40px] top-[-40px] w-64 h-64 rounded-full bg-amber-400/10 pointer-events-none"></div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="space-y-4">
        {/* Search input and Quick Dropdowns */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search Haldiram products (e.g. Aloo Bhujia, Gulab Jamun, Soan Papdi, 1kg)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-stone-200 text-xs sm:text-sm shadow-xs focus:ring-2 focus:ring-red-600 focus:outline-none placeholder:text-stone-400 font-medium"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="py-3 px-3.5 bg-white rounded-2xl border border-stone-200 text-xs font-semibold text-stone-700 shadow-xs focus:ring-2 focus:ring-red-600 focus:outline-none"
            >
              <option value="margin">Sort: Highest Margin (%)</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="popular">Bestsellers First</option>
            </select>

            <button
              onClick={() => setOnlyInStock(!onlyInStock)}
              className={`py-3 px-4 rounded-2xl border text-xs font-bold transition flex items-center gap-1.5 shadow-xs whitespace-nowrap ${
                onlyInStock
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
              }`}
            >
              <Boxes className="w-4 h-4" />
              <span>In Stock Only</span>
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-red-700 text-white shadow-sm'
                  : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-stone-200 animate-pulse h-80"></div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-stone-200 p-8">
          <Package className="w-16 h-16 mx-auto mb-3 text-stone-300" />
          <h3 className="font-bold text-stone-800 text-base">No Haldiram Products Found</h3>
          <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
            Try searching with a different keyword or select another product category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredProducts.map((prod) => {
            const marginPercentage = Math.round(((prod.mrp - prod.wholesalePrice) / prod.mrp) * 100);
            const cartonWholesaleTotal = Math.round(prod.wholesalePrice * prod.casePack);
            const cartonProfit = Math.round((prod.mrp - prod.wholesalePrice) * prod.casePack);
            const inCart = cart.find(c => c.product.id === prod.id);

            return (
              <div
                key={prod.id}
                className="bg-white rounded-3xl border border-stone-200 shadow-xs hover:shadow-md transition duration-200 overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {/* Image Container with Badges */}
                  <div className="relative aspect-4/3 overflow-hidden bg-stone-100">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />

                    {/* Vegetarian Haldiram Badge */}
                    <div className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs p-1 rounded-md shadow-xs border border-stone-200">
                      <div className="w-3.5 h-3.5 border-2 border-emerald-600 flex items-center justify-center p-0.5">
                        <div className="w-2 h-2 rounded-full bg-emerald-600"></div>
                      </div>
                    </div>

                    {/* Category or Bestseller Tag */}
                    {prod.badge && (
                      <div className="absolute top-2.5 right-2.5 bg-red-700 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow">
                        {prod.badge}
                      </div>
                    )}

                    {/* Margin Badge Overlay */}
                    <div className="absolute bottom-2.5 left-2.5 bg-emerald-800/90 text-amber-300 backdrop-blur-xs text-[10px] font-black px-2 py-0.5 rounded-md shadow-xs flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      <span>{marginPercentage}% Retail Margin</span>
                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="p-4 space-y-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                        {prod.category}
                      </span>
                      <h3 className="font-extrabold text-sm text-stone-900 leading-snug line-clamp-1">
                        {prod.name}
                      </h3>
                      {prod.hindiName && (
                        <div className="text-[11px] text-stone-500 font-medium truncate">
                          {prod.hindiName}
                        </div>
                      )}
                    </div>

                    <div className="text-[11px] text-stone-600 flex items-center gap-1.5 font-medium">
                      <span className="bg-stone-100 px-2 py-0.5 rounded text-stone-700 font-semibold">
                        {prod.packSize}
                      </span>
                      <span>•</span>
                      <span className="font-mono text-stone-700">
                        1 Ctn = <b>{prod.casePack} pcs</b>
                      </span>
                    </div>

                    {/* Pricing Box */}
                    <div className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-1 text-xs">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="text-[10px] font-bold text-stone-500 block">Wholesale Rate:</span>
                          <span className="text-base font-black text-red-700 font-mono">
                            ₹{prod.wholesalePrice}
                            <span className="text-[10px] font-normal text-stone-500"> / pc</span>
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-stone-400 block">MRP:</span>
                          <span className="text-xs text-stone-400 line-through font-mono">
                            ₹{prod.mrp}
                          </span>
                        </div>
                      </div>

                      <div className="pt-1 border-t border-amber-200 flex justify-between items-center text-[10px]">
                        <span className="font-semibold text-stone-600">Carton Price ({prod.casePack} pcs):</span>
                        <span className="font-bold text-stone-900 font-mono">₹{cartonWholesaleTotal.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="text-[10px] text-emerald-800 font-bold flex justify-between">
                        <span>Carton Profit:</span>
                        <span>+₹{cartonProfit.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    {/* Stock Status Indicator */}
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <span className={`font-semibold flex items-center gap-1 ${
                        prod.stockCartons > 50 ? 'text-emerald-700' : prod.stockCartons > 0 ? 'text-amber-600' : 'text-red-600'
                      }`}>
                        <span className={`w-2 h-2 rounded-full ${
                          prod.stockCartons > 50 ? 'bg-emerald-500' : prod.stockCartons > 0 ? 'bg-amber-500' : 'bg-red-500'
                        }`}></span>
                        {prod.stockCartons > 50 
                          ? `${prod.stockCartons} Cartons in Godown` 
                          : prod.stockCartons > 0 
                          ? `Low Stock: ${prod.stockCartons} Cartons` 
                          : 'Out of Stock'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Add Actions */}
                <div className="p-4 pt-0 space-y-2">
                  <button
                    onClick={() => addToCart(prod, 1, 0)}
                    disabled={!prod.isAvailable || prod.stockCartons <= 0}
                    className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition ${
                      inCart
                        ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                        : 'bg-red-700 hover:bg-red-800 text-white'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {inCart ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>In Cart ({inCart.cartonQuantity} Ctns) • Add More</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Add +1 Carton ({prod.casePack} pcs)</span>
                      </>
                    )}
                  </button>

                  <div className="flex gap-2 text-[11px]">
                    <button
                      onClick={() => addToCart(prod, 2, 0)}
                      className="flex-1 py-1 px-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold transition text-center"
                    >
                      +2 Cartons
                    </button>
                    <button
                      onClick={() => addToCart(prod, 0, 1)}
                      className="flex-1 py-1 px-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold transition text-center"
                    >
                      +1 Loose Pc
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
