import React, { useState, useEffect } from 'react';
import { sellerAPI } from '../services/api';
import { Search, RefreshCw } from 'lucide-react';

interface Order {
  id: string;
  amazonOrderId: string;
  status: string;
  purchaseDate: string;
  totalAmount: number;
  buyerName?: string;
  buyerEmail?: string;
}

interface OrdersPageProps {
  accountId: string;
}

export const OrdersPage: React.FC<OrdersPageProps> = ({ accountId }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await sellerAPI.getOrders(accountId);
        setOrders(response.data);
        setFilteredOrders(response.data);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
      } finally {
        setLoading(false);
      }
    };

    if (accountId) {
      fetchOrders();
    }
  }, [accountId]);

  useEffect(() => {
    let filtered = orders;

    if (searchQuery) {
      filtered = filtered.filter(
        (order) =>
          order.amazonOrderId.includes(searchQuery) ||
          order.buyerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.buyerEmail?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter) {
      filtered = filtered.filter((order) => order.status === statusFilter);
    }

    setFilteredOrders(filtered);
  }, [searchQuery, statusFilter, orders]);

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      Pending: 'badge-warning',
      Processing: 'badge badge-success',
      Shipped: 'badge badge-success',
      Delivered: 'badge badge-success',
      Cancelled: 'badge-danger',
    };
    return colors[status] || 'badge badge-success';
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Orders</h2>
        <button className="btn btn-primary flex items-center gap-2">
          <RefreshCw size={18} />
          Sync Data
        </button>
      </div>

      {/* Filters */}
      <div className="card flex gap-4 flex-wrap">
        <div className="flex-1 min-w-[250px]">
          <input
            type="text"
            placeholder="Search orders, buyer name, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Processing">Processing</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="card overflow-x-auto">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No orders found</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b bg-gray-50">
              <tr className="text-gray-600 text-xs">
                <th className="text-left py-3 px-4 font-semibold">Order ID</th>
                <th className="text-left py-3 px-4 font-semibold">Buyer</th>
                <th className="text-left py-3 px-4 font-semibold">Date</th>
                <th className="text-right py-3 px-4 font-semibold">Amount</th>
                <th className="text-left py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-b hover:bg-gray-50 transition">
                  <td className="py-3 px-4 font-mono text-xs">{order.amazonOrderId.substring(0, 12)}...</td>
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-medium">{order.buyerName || 'N/A'}</p>
                      <p className="text-gray-500 text-xs">{order.buyerEmail || 'N/A'}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{new Date(order.purchaseDate).toLocaleDateString()}</td>
                  <td className="py-3 px-4 text-right font-semibold">₹{order.totalAmount.toFixed(2)}</td>
                  <td className="py-3 px-4">
                    <span className={getStatusColor(order.status)}>{order.status}</span>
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
