import React, { useState, useEffect } from 'react';
import { sellerAPI } from '../services/api';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { IndianRupee, ShoppingCart, Package, TrendingUp } from 'lucide-react';

interface DashboardProps {
  accountId: string;
}

interface DashboardStats {
  dateRange: {
    start: string;
    end: string;
  };
  summary: {
    totalSales: number;
    totalOrders: number;
    totalUnits: number;
    avgOrderValue: number;
    avgOrderSize: number;
  };
  dailyData: any[];
}

export const Dashboard: React.FC<DashboardProps> = ({ accountId }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [salesData, setSalesData] = useState<any[]>([]);
  const [orderMetrics, setOrderMetrics] = useState<any>(null);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        const [dashRes, salesRes, ordersRes, topRes] = await Promise.all([
          sellerAPI.getDashboard(accountId),
          sellerAPI.getSalesChart(accountId, 30),
          sellerAPI.getOrderMetrics(accountId),
          sellerAPI.getTopAnalyticsProducts(accountId, 5),
        ]);

        setStats(dashRes.data);
        setSalesData(salesRes.data);
        setOrderMetrics(ordersRes.data);
        setTopProducts(topRes.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (accountId) {
      fetchDashboardData();
    }
  }, [accountId]);

  const handleSync = async () => {
    try {
      setSyncing(true);
      await sellerAPI.syncAccount(accountId);
      // Refresh data after sync
      const [dashRes, salesRes, ordersRes, topRes] = await Promise.all([
        sellerAPI.getDashboard(accountId),
        sellerAPI.getSalesChart(accountId, 30),
        sellerAPI.getOrderMetrics(accountId),
        sellerAPI.getTopAnalyticsProducts(accountId, 5),
      ]);

      setStats(dashRes.data);
      setSalesData(salesRes.data);
      setOrderMetrics(ordersRes.data);
      setTopProducts(topRes.data);
    } catch (err) {
      console.error('Sync failed', err);
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <button
          onClick={handleSync}
          className="btn btn-primary"
          disabled={syncing}
        >
          {syncing ? 'Syncing...' : 'Sync from Amazon'}
        </button>
      </div>
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Sales</p>
              <p className="text-2xl font-bold">₹{stats?.summary.totalSales.toFixed(2) || 0}</p>
            </div>
            <IndianRupee className="text-green-500" size={32} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Orders</p>
              <p className="text-2xl font-bold">{stats?.summary.totalOrders || 0}</p>
            </div>
            <ShoppingCart className="text-blue-500" size={32} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Units</p>
              <p className="text-2xl font-bold">{stats?.summary.totalUnits || 0}</p>
            </div>
            <Package className="text-purple-500" size={32} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Avg Order Value</p>
              <p className="text-2xl font-bold">₹{stats?.summary.avgOrderValue.toFixed(2) || 0}</p>
            </div>
            <TrendingUp className="text-orange-500" size={32} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Avg Order Size</p>
              <p className="text-2xl font-bold">{stats?.summary.avgOrderSize.toFixed(1) || 0} units</p>
            </div>
            <Package className="text-red-500" size={32} />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Sales Trend (30 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="sales" stroke="#3B82F6" name="Sales (₹)" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Order Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Orders by Status</h3>
          <div className="space-y-3">
            {orderMetrics?.byStatus &&
              Object.entries(orderMetrics.byStatus).map(([status, count]: [string, any]) => (
                <div key={status} className="flex justify-between items-center">
                  <span className="text-gray-600">{status}</span>
                  <span className="badge badge-success">{count} orders</span>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Top Products</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b">
              <tr className="text-gray-600">
                <th className="text-left py-2">ASIN</th>
                <th className="text-left py-2">SKU</th>
                <th className="text-right py-2">Quantity Sold</th>
                <th className="text-right py-2">Revenue</th>
                <th className="text-right py-2">Orders</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((product) => (
                <tr key={product.asin} className="border-b hover:bg-gray-50">
                  <td className="py-3 font-mono text-xs">{product.asin}</td>
                  <td className="py-3">{product.sku}</td>
                  <td className="py-3 text-right">{product.quantity}</td>
                  <td className="py-3 text-right font-semibold">₹{product.revenue.toFixed(2)}</td>
                  <td className="py-3 text-right">{product.orderCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
