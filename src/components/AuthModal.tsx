import React, { useState } from 'react';
import { X, Landmark, Shield, User, HelpCircle, Key, CreditCard } from 'lucide-react';
import { UserProfile, RoleType } from '../types';
import { PRE_SEEDED_USERS } from '../mockData';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
  initialTab: 'member' | 'rcp' | 'admin';
}

export default function AuthModal({
  isOpen,
  onClose,
  onLoginSuccess,
  initialTab
}: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'member' | 'rcp' | 'admin'>(initialTab);
  
  // Form fields
  const [memberId, setMemberId] = useState('');
  const [password, setPassword] = useState('');
  
  const [rcpClubName, setRcpClubName] = useState('');
  const [rcpMembershipNo, setRcpMembershipNo] = useState('');
  const [rcpVerification, setRcpVerification] = useState('Letter of Credential Uploaded');

  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [errorMess, setErrorMess] = useState('');
  const [isSsoValidating, setIsSsoValidating] = useState(false);

  if (!isOpen) return null;

  // Handles quick fill profile injection
  const handleQuickFill = (profileId: string) => {
    const user = PRE_SEEDED_USERS.find(u => u.id === profileId);
    if (user) {
      if (user.role === 'member') {
        setMemberId(user.memberId || '');
        setPassword('password');
        setActiveTab('member');
      } else if (user.role === 'rcp') {
        setRcpClubName(user.affiliatedClub || '');
        setRcpMembershipNo(user.rcpMembershipNumber || '');
        setRcpVerification(user.verificationDetails || '');
        setActiveTab('rcp');
      } else if (user.role === 'admin') {
        setAdminEmail(user.email);
        setAdminPassword('admin123');
        setActiveTab('admin');
      }
      setErrorMess('');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSsoValidating(true);
    setErrorMess('');

    setTimeout(() => {
      setIsSsoValidating(false);
      
      if (activeTab === 'member') {
        const found = PRE_SEEDED_USERS.find(u => u.memberId?.toUpperCase() === memberId.toUpperCase() && u.role === 'member');
        if (found) {
          onLoginSuccess(found);
          onClose();
        } else {
          setErrorMess('Invalid Membership ID. Try pre-seeded ID: MHC-1847');
        }
      } else if (activeTab === 'rcp') {
        if (!rcpClubName || !rcpMembershipNo) {
          setErrorMess('Please provide your Affiliated Club Name and Reciprocal ID.');
          return;
        }
        // Build simulated RCP session user
        const rcpUser: UserProfile = {
          id: `rcp-temp-${Date.now()}`,
          name: 'Honorable Reciprocal Guest',
          email: 'rcp.visitor@affiliatedclub.com',
          role: 'rcp',
          affiliatedClub: rcpClubName,
          rcpMembershipNumber: rcpMembershipNo,
          verificationDetails: rcpVerification
        };
        onLoginSuccess(rcpUser);
        onClose();
      } else {
        const found = PRE_SEEDED_USERS.find(u => u.email === adminEmail && u.role === 'admin');
        if (found) {
          onLoginSuccess(found);
          onClose();
        } else {
          setErrorMess('Admin not found. Try pre-seeded profile: admin@heritageclub.org');
        }
      }
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-brand-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div 
        className="bg-[#FCFAF5] w-full max-w-lg rounded-xl overflow-hidden shadow-2xl border border-brand-gold/40 relative"
        id="auth-modal-card"
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-500 hover:text-brand-navy p-1"
          id="btn-close-auth"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="bg-brand-navy py-6 px-8 text-center border-b border-brand-gold/30">
          <Landmark className="h-10 w-10 text-brand-gold mx-auto mb-2" />
          <h2 className="font-serif text-2xl text-brand-gold font-heading tracking-wide">
            PORTAL SECURE SIGN-IN
          </h2>
          <p className="text-gray-300 text-xs mt-1 uppercase font-mono tracking-widest">
            Grand Heritage Clubs Association
          </p>
        </div>

        {/* Credentials Tab Options */}
        <div className="flex border-b border-gray-200 bg-gray-50">
          <button
            onClick={() => { setActiveTab('member'); setErrorMess(''); }}
            className={`flex-1 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 font-sans transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'member' 
                ? 'border-brand-gold text-brand-navy bg-white' 
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
            id="tab-member-auth"
          >
            <User className="h-3.5 w-3.5" />
            Member
          </button>
          
          <button
            onClick={() => { setActiveTab('rcp'); setErrorMess(''); }}
            className={`flex-1 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 font-sans transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'rcp' 
                ? 'border-brand-gold text-brand-navy bg-white' 
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
            id="tab-rcp-auth"
          >
            <CreditCard className="h-3.5 w-3.5" />
            Reciprocal Club
          </button>

          <button
            onClick={() => { setActiveTab('admin'); setErrorMess(''); }}
            className={`flex-1 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 font-sans transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'admin' 
                ? 'border-brand-gold text-brand-navy bg-white' 
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
            id="tab-admin-auth"
          >
            <Shield className="h-3.5 w-3.5" />
            Club Admin
          </button>
        </div>

        {/* Quick Demo Autofill section */}
        <div className="p-4 bg-brand-gold-light/40 border-b border-brand-gold/15 flex flex-col items-center">
          <span className="text-[10px] uppercase font-mono tracking-wider text-brand-navy font-semibold mb-2">
            🗝️ Developer Sandbox - Quick Test Autofills:
          </span>
          <div className="flex flex-wrap justify-center gap-2">
            <button 
              onClick={() => handleQuickFill('usr-1')}
              className="px-2.5 py-1 bg-brand-navy hover:bg-brand-navy/90 text-[10px] text-brand-gold rounded border border-brand-gold/30 transition-all uppercase tracking-wide"
            >
              Demo Member
            </button>
            <button 
              onClick={() => handleQuickFill('usr-2')}
              className="px-2.5 py-1 bg-brand-navy hover:bg-brand-navy/90 text-[10px] text-brand-gold rounded border border-brand-gold/30 transition-all uppercase tracking-wide"
            >
              Demo RCP Guest
            </button>
            <button 
              onClick={() => handleQuickFill('usr-3')}
              className="px-2.5 py-1 bg-brand-navy hover:bg-brand-navy/90 text-[10px] text-brand-gold rounded border border-brand-gold/30 transition-all uppercase tracking-wide"
            >
              Demo Admin Office
            </button>
          </div>
        </div>

        {/* Login Form content */}
        <form onSubmit={handleLoginSubmit} className="p-8 space-y-5" id="auth-modal-form">
          {errorMess && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded border border-red-200 font-sans" id="auth-error">
              ⚠️ {errorMess}
            </div>
          )}

          {activeTab === 'member' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1 font-sans">
                  Existing Membership ID
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MHC-1847"
                  value={memberId}
                  onChange={e => setMemberId(e.target.value)}
                  className="w-full text-sm px-4 py-2.5 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold bg-white outline-none"
                  id="input-member-id"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 font-sans">
                    Single Sign-On Password
                  </label>
                  <button 
                    type="button" 
                    onClick={() => alert("Simulated: An SSH authentication token or OTP link has been dispatched to your member-registered mobile +91 ******847.")}
                    className="text-[10px] text-brand-royal hover:underline font-medium"
                  >
                    Forgot Password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full text-sm px-4 py-2.5 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold bg-white outline-none"
                  id="input-member-pwd"
                />
              </div>

              <div className="flex items-center space-x-2 py-1">
                <input 
                  type="checkbox" 
                  defaultChecked 
                  id="chk-sso" 
                  className="rounded text-brand-navy focus:ring-brand-gold"
                />
                <label htmlFor="chk-sso" className="text-[11px] text-gray-500 font-sans cursor-pointer">
                  Validate identity securely via Heritage Association Single Sign-On (SSO)
                </label>
              </div>
            </div>
          )}

          {activeTab === 'rcp' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1 font-sans">
                  Affiliated Reciprocal Club
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Golf Club Bangalore"
                  value={rcpClubName}
                  onChange={e => setRcpClubName(e.target.value)}
                  className="w-full text-sm px-4 py-2.5 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold bg-white outline-none"
                  id="input-rcp-club"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1 font-sans">
                  Reciprocal Card Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. RGC-5421"
                  value={rcpMembershipNo}
                  onChange={e => setRcpMembershipNo(e.target.value)}
                  className="w-full text-sm px-4 py-2.5 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold bg-white outline-none"
                  id="input-rcp-no"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1 font-sans">
                  Identity Verification Credentials
                </label>
                <input
                  type="text"
                  required
                  value={rcpVerification}
                  onChange={e => setRcpVerification(e.target.value)}
                  placeholder="e.g. Letter of introduction verified by Secretary"
                  className="w-full text-sm px-4 py-2.5 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold bg-white outline-none"
                  id="input-rcp-verify"
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  *Reciprocal bookings are hosted in accordance with bilateral covenants. Proof of verification required upon arrival.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'admin' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1 font-sans">
                  Club Office Email ID
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. admin@heritageclub.org"
                  value={adminEmail}
                  onChange={e => setAdminEmail(e.target.value)}
                  className="w-full text-sm px-4 py-2.5 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold bg-white outline-none"
                  id="input-admin-email"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1 font-sans">
                  Secure Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={adminPassword}
                  onChange={e => setAdminPassword(e.target.value)}
                  className="w-full text-sm px-4 py-2.5 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold bg-white outline-none"
                  id="input-admin-pwd"
                />
              </div>
            </div>
          )}

          {/* Action Button */}
          <button
            type="submit"
            disabled={isSsoValidating}
            className="w-full py-3 bg-brand-navy hover:bg-brand-navy/95 text-white border border-brand-gold text-xs uppercase font-semibold tracking-widest transition-all rounded shadow-md mt-6 flex items-center justify-center gap-2 hover:shadow-lg disabled:opacity-75"
            id="btn-auth-submit"
          >
            {isSsoValidating ? (
              <>
                <svg className="animate-spin h-4 w-4 text-brand-gold" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Securing Covenant Connection...
              </>
            ) : (
              <>
                <Landmark className="h-4 w-4 text-brand-gold" />
                Authenticate Secure Tunnel
              </>
            )}
          </button>
        </form>

        {/* Modal Footer Info */}
        <div className="bg-gray-50 border-t border-gray-200 px-8 py-4 text-center">
          <p className="text-[10px] text-gray-500 font-sans flex items-center justify-center gap-1">
            🔑 Encrypted with TLS 1.3 | Security Covenants Strictly Enforced
          </p>
        </div>
      </div>
    </div>
  );
}
