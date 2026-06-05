import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Homepage from './components/Homepage';
import AuthModal from './components/AuthModal';
import MemberPortal from './components/MemberPortal';
import AdminPortal from './components/AdminPortal';
import DatabaseSchemaView from './components/DatabaseSchemaView';

import { 
  getStoredRooms, saveStoredRooms, 
  getStoredBookings, saveStoredBookings, 
  getStoredConfig, saveStoredConfig, 
  getStoredTallyLogs, saveStoredTallyLogs,
  INITIAL_TALLY_LOGS
} from './mockData';

import { Booking, RoomTypeInfo, BookingConfig, TallySyncLog, UserProfile, BookingStatus, PaymentStatus } from './types';
import { Sparkles, Calendar, Heart, ShieldAlert, Landmark, ArrowRight } from 'lucide-react';

export default function App() {
  // Main states
  const [rooms, setRooms] = useState<RoomTypeInfo[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [config, setConfig] = useState<BookingConfig | null>(null);
  const [tallyLogs, setTallyLogs] = useState<TallySyncLog[]>([]);

  // View Routing: 'home' | 'rooms' | 'policies' | 'schema' | 'member_dashboard' | 'admin_dashboard'
  const [currentView, setCurrentView] = useState<string>('home');

  // Auth States
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'member' | 'rcp' | 'admin'>('member');

  // Load state from sandbox localStorage initially
  useEffect(() => {
    setRooms(getStoredRooms());
    setBookings(getStoredBookings());
    setConfig(getStoredConfig());
    setTallyLogs(getStoredTallyLogs());
  }, []);

  // Sync methods to maintain custom edits in sandbox filesystem
  const handleUpdateRooms = (updatedRooms: RoomTypeInfo[]) => {
    setRooms(updatedRooms);
    saveStoredRooms(updatedRooms);
  };

  const handleUpdateConfig = (newConfig: BookingConfig) => {
    setConfig(newConfig);
    saveStoredConfig(newConfig);
  };

  // Execute a secure booking
  const handleAddBooking = (newBooking: Booking) => {
    const updated = [newBooking, ...bookings];
    setBookings(updated);
    saveStoredBookings(updated);
    
    // Auto-schedule an invoice synchronization log for Tally
    const addTallyLog: TallySyncLog = {
      id: `tally-lc-${Date.now()}`,
      timestamp: new Date().toISOString(),
      syncType: 'invoice',
      status: 'pending',
      recordsSynced: 1,
      message: `Invoice INV-${newBooking.referenceNumber} for ${newBooking.userName} queued for standard Tally scheduler.`,
      retryCount: 0
    };
    
    const updatedLogs = [addTallyLog, ...tallyLogs];
    setTallyLogs(updatedLogs);
    saveStoredTallyLogs(updatedLogs);
  };

  // Modify stay dates during Rescheduling
  const handleRescheduleBooking = (id: string, newIn: string, newOut: string, diff: number) => {
    const updated = bookings.map(b => {
      if (b.id === id) {
        const rescheduleEvent = {
          originalCheckIn: b.checkIn,
          originalCheckOut: b.checkOut,
          newCheckIn: newIn,
          newCheckOut: newOut,
          modifiedAt: new Date().toISOString(),
          differenceAmount: diff
        };
        
        return {
          ...b,
          checkIn: newIn,
          checkOut: newOut,
          totalAmount: b.totalAmount + diff,
          amountPaid: b.amountPaid + (diff > 0 ? diff : 0), // settle up charges if positive
          rescheduleHistory: [...b.rescheduleHistory, rescheduleEvent]
        };
      }
      return b;
    });

    setBookings(updated);
    saveStoredBookings(updated);

    // Push Tally Sync event info
    const log: TallySyncLog = {
      id: `tally-lc-${Date.now()}`,
      timestamp: new Date().toISOString(),
      syncType: 'invoice',
      status: 'success',
      recordsSynced: 1,
      message: `Synchronized rescheduled ledger adjustments for Booking ID ${id}. Difference: ₹ ${diff.toLocaleString('en-IN')}`,
      retryCount: 0
    };
    const updatedLogs = [log, ...tallyLogs];
    setTallyLogs(updatedLogs);
    saveStoredTallyLogs(updatedLogs);

    alert(`Rescheduling completed! Shifted check-in boundaries safely. Tariff adjustment: INR ${diff.toLocaleString('en-IN')}`);
  };

  // Handle Cancellation
  const handleCancelBooking = (id: string, refund: number, charge: number) => {
    const updated = bookings.map(b => {
      if (b.id === id) {
        return {
          ...b,
          status: 'cancelled' as BookingStatus,
          paymentStatus: 'refunded' as PaymentStatus,
          cancellationHistory: {
            cancelledAt: new Date().toISOString(),
            cancellationCharge: charge,
            refundAmount: refund
          }
        };
      }
      return b;
    });

    setBookings(updated);
    saveStoredBookings(updated);

    // Queue refund vouchers in Tally SyncLogs
    const cancelLog: TallySyncLog = {
      id: `tally-lc-${Date.now()}`,
      timestamp: new Date().toISOString(),
      syncType: 'refund',
      status: 'pending',
      recordsSynced: 1,
      message: `Refund Voucher RFD-${id.replace('res-', '')} of ₹ ${refund.toLocaleString('en-IN')} queued for Tally billing ledger.`,
      retryCount: 0
    };
    
    const updatedLogs = [cancelLog, ...tallyLogs];
    setTallyLogs(updatedLogs);
    saveStoredTallyLogs(updatedLogs);
  };

  // Administrative action to check-in/checkout
  const handleUpdateBookingStatus = (id: string, status: BookingStatus, paymentStatus?: PaymentStatus) => {
    const updated = bookings.map(b => {
      if (b.id === id) {
        return {
          ...b,
          status,
          ...(paymentStatus ? { paymentStatus } : {})
        };
      }
      return b;
    });
    setBookings(updated);
    saveStoredBookings(updated);
  };

  const handleUpdateBooking = (updatedBooking: Booking) => {
    const updated = bookings.map(b => b.id === updatedBooking.id ? updatedBooking : b);
    setBookings(updated);
    saveStoredBookings(updated);
  };

  // Force executing tally synchronize ledger entries and retry queued items
  const handleForceTallySync = () => {
    // Convert all 'pending' and 'error' logs into 'success' log states representing scheduler completed
    const updated = tallyLogs.map(log => {
      if (log.status === 'pending' || log.status === 'error') {
        return {
          ...log,
          status: 'success' as const,
          message: `${log.message} - ✔ Successfully resolved and synchronized by administrative invocation job.`
        };
      }
      return log;
    });

    setTallyLogs(updated);
    saveStoredTallyLogs(updated);
  };

  // Wipes state clean back to original values
  const handleClearDatabase = () => {
    localStorage.removeItem('GHC_ROOM_SETTINGS');
    localStorage.removeItem('GHC_BOOKINGS');
    localStorage.removeItem('GHC_CONFIG');
    localStorage.removeItem('GHC_TALLY_LOGS');
    window.location.reload();
  };

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    if (user.role === 'admin') {
      setCurrentView('admin_dashboard');
    } else {
      setCurrentView('member_dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('home');
  };

  const openAuthWithTab = (role: 'member' | 'rcp' | 'admin') => {
    setAuthModalTab(role);
    setIsAuthModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-brand-charcoal bg-brand-cream">
      
      {/* Colonial style branding header */}
      <Header 
        currentUser={currentUser}
        onLogout={handleLogout}
        onViewChange={setCurrentView}
        currentView={currentView}
        onOpenAuth={openAuthWithTab}
      />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {config && (
          <>
            {/* View Switching */}
            {currentView === 'home' && (
              <Homepage 
                rooms={rooms} 
                config={config} 
                onOpenAuth={openAuthWithTab} 
                onSearchQuery={(inD, outD) => {
                  setAuthModalTab('member');
                  setIsAuthModalOpen(true);
                  alert(`Dates Selected: Check-In on ${inD}, Checkout on ${outD}.\nPlease quick-fill a profile below to log in and secure booking dates.`);
                }}
              />
            )}

            {currentView === 'rooms' && (
              <div className="space-y-8 animate-fadeIn">
                <div className="text-center max-w-2xl mx-auto">
                  <h2 className="font-serif text-3xl font-bold font-heading text-brand-navy">Estate Suite Catalogue</h2>
                  <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-mono">Bespoke colonial properties furnished with teak panels and butler verandas</p>
                  <div className="w-12 h-[2px] bg-brand-gold mx-auto mt-3" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {rooms.map(room => (
                    <div key={room.id} className="bg-white border rounded-xl overflow-hidden shadow-sm flex flex-col sm:flex-row">
                      <img src={room.image} alt={room.name} className="w-full sm:w-48 h-48 object-cover border-r border-gray-100" />
                      <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="font-serif text-lg font-bold text-brand-navy">{room.name}</h4>
                          <span className="text-[10px] uppercase font-mono tracking-wider text-brand-gold">Nightly Rate: ₹ {room.tariff.toLocaleString('en-IN')}</span>
                          <p className="text-xs text-gray-500 mt-2">{room.description}</p>
                        </div>
                        <button 
                          onClick={() => openAuthWithTab('member')}
                          className="w-full py-1.5 bg-brand-navy hover:bg-brand-navy/95 text-brand-gold text-xs font-semibold uppercase tracking-wider rounded border border-brand-gold/30 mt-3"
                        >
                          Book this cot
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentView === 'policies' && (
              <div className="bg-white rounded-xl border border-gray-150 p-8 shadow-sm space-y-6 animate-fadeIn">
                <div className="border-b pb-4">
                  <h2 className="font-serif text-2xl font-bold font-heading text-brand-navy">Grand Heritage Charter Code & Guidelines</h2>
                  <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-mono">Governed strictly by reciprocal secretary covenants</p>
                </div>

                <div className="space-y-4 text-xs text-gray-600 leading-relaxed font-sans">
                  <h3 className="font-serif text-lg font-bold text-brand-navy">I. STAY CONSTRAINTS</h3>
                  <p>Guests and members may book rooms up to a maximum duration of <strong>{config.maxStayDays} consecutive stay nights</strong>. Any further reservation extensions require formal application and physical sign-offs at the Secretary Desk.</p>

                  <h3 className="font-serif text-lg font-bold text-brand-navy mt-6">II. ADVANCE DEPOSIT</h3>
                  <p>Our booking window code opens up to <strong>{config.advanceBookingDays} days prior to target check-in</strong>. An advance of <strong>{config.advancePaymentPercentage}% of total billings</strong> (including taxes SGD/CGST of 18%) is strictly required to secure reservations.</p>

                  <h3 className="font-serif text-lg font-bold text-brand-navy mt-6">III. CANCELLATION OVERHEADS</h3>
                  <p>Terminating locks within 72 hours of expected checking-in incurs a fixed administrative overhead penalty of <strong>INR 1,000</strong>. Sums rest are returned via identical digital payment ledger paths synchronously.</p>
                </div>
              </div>
            )}

            {currentView === 'schema' && (
              <div className="animate-fadeIn">
                <DatabaseSchemaView />
              </div>
            )}

            {currentView === 'member_dashboard' && currentUser && (
              <div className="animate-fadeIn">
                <MemberPortal 
                  currentUser={currentUser}
                  bookings={bookings}
                  rooms={rooms}
                  config={config}
                  onAddBooking={handleAddBooking}
                  onUpdateBooking={handleUpdateBooking}
                  onCancelBooking={handleCancelBooking}
                  onRescheduleBooking={handleRescheduleBooking}
                />
              </div>
            )}

            {currentView === 'admin_dashboard' && currentUser?.role === 'admin' && (
              <div className="animate-fadeIn">
                <AdminPortal 
                  bookings={bookings}
                  rooms={rooms}
                  config={config}
                  tallyLogs={tallyLogs}
                  onUpdateRooms={handleUpdateRooms}
                  onUpdateConfig={handleUpdateConfig}
                  onUpdateBookingStatus={handleUpdateBookingStatus}
                  onForceTallySync={handleForceTallySync}
                  onClearDatabase={handleClearDatabase}
                />
              </div>
            )}
          </>
        )}
      </main>

      {/* Corporate Heritage Footer */}
      <footer className="mt-16 bg-brand-navy border-t border-brand-gold/30 text-white select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <span className="font-serif text-sm text-brand-gold font-heading tracking-wider">THE GRAND HERITAGE COVENANT</span>
            <p className="text-[11px] text-gray-400 mt-2 leading-relaxed">
              Serving our premium community since 1886. Nestled in traditional Indian architectures, backed by modern digital ledger security.
            </p>
          </div>
          <div>
            <span className="font-serif text-sm text-brand-gold font-heading tracking-widest uppercase">Secretariat Bureau</span>
            <span className="block text-[11px] text-gray-400 mt-2">📍 43, Montieth Road, Chennai 600008, India</span>
            <span className="block text-[11px] text-gray-400">📞 +91 44 2855 0641</span>
            <span className="block text-[11px] text-gray-400">✉ contact@grandheritageclub.org</span>
          </div>
          <div className="text-left sm:text-right">
            <span className="block text-[10px] tracking-widest text-[#EADB9F] font-mono leading-none">SYSTEM REPORT STATUS</span>
            <span className="text-[11px] font-semibold text-green-400 mt-2 block">● ALL INTEGRATION SYSTEMS LIVE</span>
            <span className="block text-[9px] text-gray-500 font-mono mt-1">TALLY SYNC INTEGRATION ACTIVE (15 MINS INTERVAL)</span>
          </div>
        </div>
        <div className="bg-brand-navy/80 border-t border-brand-gold/15 py-4 text-center text-[10px] tracking-widest text-gray-550 font-mono">
          © 2026 THE GRAND HERITAGE PRIVATE CLUB. ALL COVENANTS RESERVED.
        </div>
      </footer>

      {/* Secured auth modal popup */}
      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialTab={authModalTab}
        onLoginSuccess={handleLoginSuccess}
      />

    </div>
  );
}
