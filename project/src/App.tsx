import { useState, useEffect } from 'react';
import { DataSeeder } from './services/DataSeeder';
import { AuthController } from './controllers/AuthController';
import Header from './components/common/Header';
import ChatBox from './components/common/ChatBox';
import HomePage from './components/views/HomePage';
import LoginPage from './components/views/LoginPage';
import RegisterPage from './components/views/RegisterPage';
import AdminPage from './components/views/AdminPage';
import CartPage from './components/views/CartPage';
import CheckoutPage from './components/views/CheckoutPage';
import OrderTrackingPage from './components/views/OrderTrackingPage';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  // Auto reset storage on version change
  useEffect(() => {
    const APP_VERSION = '2025-09-08-2';
    const stored = localStorage.getItem('ipharma_app_version');
    if (stored !== APP_VERSION) {
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch {
        // ignore
      }
      localStorage.setItem('ipharma_app_version', APP_VERSION);
    }
  }, []);

  // Initialize sample data on first load
  useEffect(() => {
    DataSeeder.seedData();
  }, []);

  // Check authentication and redirect appropriately
  useEffect(() => {
    const currentUser = AuthController.getCurrentUser();
    
    // If user is logged in and on auth pages, redirect to appropriate page
    if (currentUser && (currentPage === 'login' || currentPage === 'register')) {
      if (currentUser.role === 'admin') {
        setCurrentPage('admin');
      } else {
        setCurrentPage('home');
      }
    }
    
    // If user is not logged in and tries to access protected pages, redirect to login
    if (!currentUser && (currentPage === 'admin' || currentPage === 'cart')) {
      setCurrentPage('login');
    }
  }, [currentPage]);

  useEffect(() => {
    const handleNavigate = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.page) {
        setCurrentPage(customEvent.detail.page);
      }
    };
    window.addEventListener('navigate', handleNavigate as EventListener);
    return () => window.removeEventListener('navigate', handleNavigate as EventListener);
  }, []);

  const handlePageChange = (page: string) => {
    setCurrentPage(page);
    setSearchQuery(''); // Clear search when changing pages
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (currentPage !== 'home') {
      setCurrentPage('home'); // Go to home page for search results
    }
  };

  const handleRefresh = () => {
    setRefreshKey((prev: number) => prev + 1);
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'login':
        return <LoginPage onPageChange={handlePageChange} />;
      case 'register':
        return <RegisterPage onPageChange={handlePageChange} />;
      case 'admin':
        return <AdminPage key={refreshKey} />;
      case 'cart':
        return <CartPage key={refreshKey} />;
      case 'checkout':
        return <CheckoutPage />;
      case 'track-order':
        return <OrderTrackingPage />;
      case 'home':
      default:
        return (
          <HomePage 
            searchQuery={searchQuery} 
            onRefresh={handleRefresh}
          />
        );
    }
  };

  const shouldShowHeaderSearch = currentPage === 'home';

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        currentPage={currentPage}
        onPageChange={handlePageChange}
        onSearch={shouldShowHeaderSearch ? handleSearch : undefined}
      />
      <main>
        {renderCurrentPage()}
      </main>
      <ChatBox />
      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">iPharma</h3>
              <p className="text-gray-300 text-sm">
                Your trusted online pharmacy for medicines, medical equipment, and health products.
                Quality healthcare products delivered to your door.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><button onClick={() => handlePageChange('home')} className="hover:text-white">Home</button></li>
                <li><button onClick={() => handlePageChange('track-order')} className="hover:text-white">Track Order</button></li>
                <li>
                  <button
                    onClick={() => {
                      try {
                        localStorage.clear();
                        sessionStorage.clear();
                      } catch {
                        // ignore
                      }
                      window.location.reload();
                    }}
                    className="hover:text-white"
                  >
                    Reset Data
                  </button>
                </li>
                <li><a href="#" className="hover:text-white">About Us</a></li>
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white">Terms of Service</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Contact Info</h3>
              <div className="space-y-2 text-sm text-gray-300">
                <p>📞 +880-1234-567890</p>
                <p>📧 support@ipharma.com</p>
                <p>📍 Dhaka, Bangladesh</p>
                <p>🕒 9 AM - 9 PM (Daily)</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 iPharma. All rights reserved. | Made with ❤️ for better healthcare</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;