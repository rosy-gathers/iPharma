import React, { useState } from 'react';
import { ShoppingCart, User, LogOut, Package, Search, Menu, X } from 'lucide-react';
import { AuthController } from '../../controllers/AuthController';
import { BuyerController } from '../../controllers/BuyerController';

interface HeaderProps {
  onPageChange: (page: string) => void;
  currentPage: string;
  onSearch?: (query: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onPageChange, currentPage, onSearch }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const currentUser = AuthController.getCurrentUser();
  const cart = BuyerController.getCart();
  const cartItemCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) || 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchQuery);
  };

  const handleLogout = () => {
    AuthController.logout();
    onPageChange('home');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <header className="bg-white shadow-lg border-b-2 border-blue-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <div 
            className="flex items-center cursor-pointer"
            onClick={() => onPageChange('home')}
          >
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-green-600 rounded-lg flex items-center justify-center mr-3">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">iPharma</h1>
              <p className="text-xs text-gray-500">Your Health, Our Priority</p>
            </div>
          </div>

          {/* Search Bar (Desktop) */}
          {onSearch && (
            <div className="hidden md:block flex-1 max-w-md mx-8">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search medicines, equipment..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                </div>
              </form>
            </div>
          )}

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {currentUser ? (
              <>
                <div className="flex items-center text-sm text-gray-600">
                  <User className="w-4 h-4 mr-1" />
                  <span>{currentUser.name}</span>
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                    currentUser.role === 'admin' 
                      ? 'bg-purple-100 text-purple-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
                  </span>
                </div>

                {currentUser.role === 'admin' && (
                  <button
                    onClick={() => onPageChange('admin')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      currentPage === 'admin'
                        ? 'bg-purple-600 text-white'
                        : 'text-purple-600 hover:bg-purple-50'
                    }`}
                  >
                    Admin Panel
                  </button>
                )}

                {currentUser.role === 'buyer' && (
                  <button
                    onClick={() => onPageChange('cart')}
                    className={`relative px-4 py-2 rounded-lg font-medium transition-colors ${
                      currentPage === 'cart'
                        ? 'bg-green-600 text-white'
                        : 'text-green-600 hover:bg-green-50'
                    }`}
                  >
                    <ShoppingCart className="w-5 h-5 inline mr-2" />
                    Cart
                    {cartItemCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {cartItemCount}
                      </span>
                    )}
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  className="flex items-center px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </button>
              </>
            ) : (
              <div className="flex space-x-2">
                <button
                  onClick={() => onPageChange('login')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentPage === 'login'
                      ? 'bg-blue-600 text-white'
                      : 'text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  Login
                </button>
                <button
                  onClick={() => onPageChange('register')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentPage === 'register'
                      ? 'bg-green-600 text-white'
                      : 'text-green-600 hover:bg-green-50'
                  }`}
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Search Bar */}
        {onSearch && (
          <div className="md:hidden pb-4">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search medicines, equipment..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              </div>
            </form>
          </div>
        )}

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 pt-4 pb-4">
            {currentUser ? (
              <div className="space-y-4">
                <div className="flex items-center text-sm text-gray-600 pb-2">
                  <User className="w-4 h-4 mr-2" />
                  <span>{currentUser.name}</span>
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                    currentUser.role === 'admin' 
                      ? 'bg-purple-100 text-purple-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
                  </span>
                </div>

                {currentUser.role === 'admin' && (
                  <button
                    onClick={() => {
                      onPageChange('admin');
                      setIsMenuOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 rounded-lg font-medium transition-colors ${
                      currentPage === 'admin'
                        ? 'bg-purple-600 text-white'
                        : 'text-purple-600 hover:bg-purple-50'
                    }`}
                  >
                    Admin Panel
                  </button>
                )}

                {currentUser.role === 'buyer' && (
                  <button
                    onClick={() => {
                      onPageChange('cart');
                      setIsMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-2 rounded-lg font-medium transition-colors ${
                      currentPage === 'cart'
                        ? 'bg-green-600 text-white'
                        : 'text-green-600 hover:bg-green-50'
                    }`}
                  >
                    <div className="flex items-center">
                      <ShoppingCart className="w-5 h-5 mr-2" />
                      Cart
                    </div>
                    {cartItemCount > 0 && (
                      <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {cartItemCount}
                      </span>
                    )}
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  onClick={() => {
                    onPageChange('login');
                    setIsMenuOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentPage === 'login'
                      ? 'bg-blue-600 text-white'
                      : 'text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    onPageChange('register');
                    setIsMenuOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentPage === 'register'
                      ? 'bg-green-600 text-white'
                      : 'text-green-600 hover:bg-green-50'
                  }`}
                >
                  Register
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;