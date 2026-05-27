import React, { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { OrdersPage } from './components/OrdersPage';
import { ProductsPage } from './components/ProductsPage';
import { Menu, BarChart3, ShoppingCart, Package } from 'lucide-react';

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'orders' | 'products'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Mock account ID - in a real app, this would come from auth
  const accountId = 'mock-account-123';

  const pages = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'products', label: 'Products', icon: Package },
  ];

  return (
    <div className="container-main flex">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-gray-900 text-white transition-all duration-300 flex flex-col`}
      >
        <div className="p-6 flex items-center justify-between">
          {sidebarOpen && <h1 className="text-xl font-bold">SellerOps</h1>}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-800 rounded-lg"
          >
            <Menu size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-2 px-4">
          {pages.map((page) => {
            const IconComponent = page.icon;
            return (
              <button
                key={page.id}
                onClick={() => setCurrentPage(page.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  currentPage === page.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800'
                }`}
              >
                <IconComponent size={20} />
                {sidebarOpen && <span>{page.label}</span>}
              </button>
            );
          })}
        </nav>

        {sidebarOpen && (
          <div className="p-4 border-t border-gray-800">
            <p className="text-xs text-gray-400">Account: {accountId}</p>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {currentPage === 'dashboard' && <Dashboard accountId={accountId} />}
          {currentPage === 'orders' && <OrdersPage accountId={accountId} />}
          {currentPage === 'products' && <ProductsPage accountId={accountId} />}
        </div>
      </div>
    </div>
  );
};
