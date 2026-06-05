import React from 'react';
import { Shield, User, LogOut, Landmark, Calendar, FileText, Settings, Users } from 'lucide-react';
import { UserProfile } from '../types';

interface HeaderProps {
  currentUser: UserProfile | null;
  onLogout: () => void;
  onViewChange: (view: string) => void;
  currentView: string;
  onOpenAuth: (role: 'member' | 'rcp' | 'admin') => void;
}

export default function Header({
  currentUser,
  onLogout,
  onViewChange,
  currentView,
  onOpenAuth
}: HeaderProps) {
  return (
    <header className="bg-brand-navy text-white shadow-sm border-b-4 border-brand-gold">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-24">
          
          {/* Logo & Branding */}
          <div 
            className="flex items-center space-x-4 cursor-pointer animate-fadeIn" 
            onClick={() => onViewChange('home')}
            id="logo-container"
          >
            <div className="w-12 h-12 border-2 border-brand-gold flex items-center justify-center bg-brand-navy shrink-0">
              <span className="font-serif text-2xl font-bold text-brand-gold">H</span>
            </div>
            <div>
              <span className="block font-serif text-xl sm:text-2xl font-semibold tracking-wider text-brand-gold font-heading leading-tight uppercase">
                THE HERITAGE CLUB
              </span>
              <span className="block text-[10px] tracking-[0.2em] text-gray-300 uppercase font-mono opacity-80">
                Est. 1892 • Premium Residency
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8" id="primary-nav">
            <button
              onClick={() => onViewChange('home')}
              className={`text-sm tracking-widest uppercase transition-colors duration-200 hover:text-brand-gold font-sans font-medium ${
                currentView === 'home' ? 'text-brand-gold border-b-2 border-brand-gold pb-1' : 'text-gray-300'
              }`}
              id="nav-home"
            >
              Home
            </button>
            <button
              onClick={() => onViewChange('rooms')}
              className={`text-sm tracking-widest uppercase transition-colors duration-200 hover:text-brand-gold font-sans font-medium ${
                currentView === 'rooms' ? 'text-brand-gold border-b-2 border-brand-gold pb-1' : 'text-gray-300'
              }`}
              id="nav-rooms"
            >
              Suites
            </button>
            <button
              onClick={() => onViewChange('policies')}
              className={`text-sm tracking-widest uppercase transition-colors duration-200 hover:text-brand-gold font-sans font-medium ${
                currentView === 'policies' ? 'text-brand-gold border-b-2 border-brand-gold pb-1' : 'text-gray-300'
              }`}
              id="nav-policies"
            >
              Policies
            </button>
          </nav>

          {/* Authentication & User Badges */}
          <div className="flex items-center space-x-4" id="auth-controls">
            {currentUser ? (
              <div className="flex items-center space-x-3 sm:space-x-4">
                
                {/* Active user status badge */}
                <div className="hidden lg:block text-right">
                  <span className="block text-xs font-semibold tracking-wider text-brand-gold hover:underline cursor-pointer" onClick={() => onViewChange(currentUser.role === 'admin' ? 'admin_dashboard' : 'member_dashboard')}>
                    {currentUser.name}
                  </span>
                  <span className="block text-[10px] text-gray-300 uppercase font-mono">
                    {currentUser.role === 'admin' 
                      ? 'Administrator' 
                      : currentUser.role === 'rcp' 
                        ? 'RCP Affiliated' 
                        : `Member: ${currentUser.memberId}`}
                  </span>
                </div>

                {/* Dashboard Shortcut Buttons */}
                {currentUser.role === 'admin' ? (
                  <button
                    onClick={() => onViewChange('admin_dashboard')}
                    className="p-2 border border-brand-gold/30 rounded-full hover:bg-brand-gold/10 text-brand-gold relative group"
                    title="Admin Dashboard"
                    id="btn-admin-dash"
                  >
                    <Shield className="h-5 w-5" />
                    <span className="absolute hidden group-hover:block bg-brand-navy text-[10px] text-white px-2 py-1 rounded top-12 -left-4 z-40 whitespace-nowrap">Admin Office</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onViewChange('member_dashboard')}
                    className="p-2 border border-brand-gold/30 rounded-full hover:bg-brand-gold/10 text-brand-gold relative group"
                    title="Member Portal"
                    id="btn-member-dash"
                  >
                    <User className="h-5 w-5" />
                    <span className="absolute hidden group-hover:block bg-brand-navy text-[10px] text-white px-2 py-1 rounded top-12 -left-4 z-40 whitespace-nowrap">My Bookings</span>
                  </button>
                )}

                {/* Logout Button */}
                <button
                  onClick={onLogout}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-red-950/40 border border-red-500/30 hover:bg-red-900/60 rounded text-xs text-red-100 transition-all uppercase tracking-wider"
                  id="btn-logout"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline text-[10px]">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                {/* Unauthenticated Options */}
                <button
                  onClick={() => onOpenAuth('member')}
                  className="px-4 py-2 text-xs uppercase tracking-wider font-semibold text-brand-navy bg-brand-gold hover:bg-brand-gold/90 border border-brand-gold transition-colors font-sans rounded"
                  id="btn-member-login"
                >
                  Member Login
                </button>
                <button
                  onClick={() => onOpenAuth('admin')}
                  className="px-3 py-2 text-xs uppercase tracking-wider font-semibold text-gray-200 bg-transparent border border-white/25 hover:bg-white/10 transition-colors font-sans rounded"
                  id="btn-admin-login"
                >
                  Admin Portal
                </button>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Heritage Sub-bar with UTC Clock */}
      <div className="bg-brand-gold/15 py-1.5 text-center border-t border-brand-gold/20 text-[10px] tracking-widest text-[#EADB9F] font-mono flex flex-col sm:flex-row justify-center sm:space-x-8 items-center">
        <span>📍 43, MONTIETH ROAD, CHENNAI, INDIA</span>
        <span className="hidden sm:inline">•</span>
        <span>🕒 PORTAL LOCAL TIME: 2026-06-04 12:38 UTC</span>
        <span className="hidden sm:inline">•</span>
        <span>💎 MADRAS CLUB RECIPROCAL COVENANT READY</span>
      </div>
    </header>
  );
}
