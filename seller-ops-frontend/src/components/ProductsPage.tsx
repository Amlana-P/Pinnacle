import React, { useState, useEffect } from 'react';
import { sellerAPI } from '../services/api';
import { AlertTriangle } from 'lucide-react';

interface Product {
  id: string;
  asin: string;
  sku: string;
  title: string;
  price: number;
  currentStock: number;
  category?: string;
  rating?: number;
  reviewCount?: number;
}

interface ProductsPageProps {
  accountId: string;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({ accountId }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const [productsRes, statsRes] = await Promise.all([
          sellerAPI.getProducts(accountId),
          sellerAPI.getProductStats(accountId),
        ]);
        setProducts(productsRes.data);
        setFilteredProducts(productsRes.data);
        setStats(statsRes.data);
      } catch (error) {
        console.error('Failed to fetch products:', error);
      } finally {
        setLoading(false);
      }
    };

    if (accountId) {
      fetchProducts();
    }
  }, [accountId]);

  useEffect(() => {
    if (!searchQuery) {
      setFilteredProducts(products);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = products.filter(
      (product) =>
        product.asin.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        product.title.toLowerCase().includes(query)
    );
    setFilteredProducts(filtered);
  }, [searchQuery, products]);

  const lowStockCount = products.filter((p) => p.currentStock < 10).length;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-gray-500 text-sm">Total Products</p>
          <p className="text-2xl font-bold">{stats?.totalProducts || 0}</p>
        </div>
        <div className="card">
          <p className="text-gray-500 text-sm">Total Inventory</p>
          <p className="text-2xl font-bold">{stats?.totalInventory || 0}</p>
        </div>
        <div className="card">
          <p className="text-gray-500 text-sm">Avg Price</p>
          <p className="text-2xl font-bold">
            ₹{Number(stats?.averagePrice ?? 0).toFixed(2)}
          </p>
        </div>
        <div className="card bg-red-50">
          <p className="text-gray-500 text-sm">Low Stock Items</p>
          <p className="text-2xl font-bold text-red-600">{stats?.lowStockCount || 0}</p>
        </div>
      </div>

      {/* Search */}
      <div className="card">
        <input
          type="text"
          placeholder="Search by ASIN, SKU, or title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Products Table */}
      <div className="card overflow-x-auto">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No products found</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b bg-gray-50">
              <tr className="text-gray-600 text-xs">
                <th className="text-left py-3 px-4 font-semibold">ASIN</th>
                <th className="text-left py-3 px-4 font-semibold">SKU</th>
                <th className="text-left py-3 px-4 font-semibold">Title</th>
                <th className="text-right py-3 px-4 font-semibold">Price</th>
                <th className="text-right py-3 px-4 font-semibold">Stock</th>
                <th className="text-center py-3 px-4 font-semibold">Rating</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id} className="border-b hover:bg-gray-50 transition">
                  <td className="py-3 px-4 font-mono text-xs">{product.asin}</td>
                  <td className="py-3 px-4">{product.sku}</td>
                  <td className="py-3 px-4">
                    <p className="truncate max-w-xs" title={product.title}>
                      {product.title}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-right">₹{Number(product.price ?? 0).toFixed(2)}</td>
                  <td className="py-3 px-4 text-right">
                    <span className={`font-semibold ${product.currentStock < 10 ? 'text-red-600' : 'text-green-600'}`}>
                      {product.currentStock}
                      {product.currentStock < 10 && <AlertTriangle className="inline ml-1" size={16} />}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    {product.rating ? (
                      <div>
                        <p className="font-medium">{product.rating.toFixed(1)}★</p>
                        <p className="text-gray-500 text-xs">({product.reviewCount})</p>
                      </div>
                    ) : (
                      <p className="text-gray-500">N/A</p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
