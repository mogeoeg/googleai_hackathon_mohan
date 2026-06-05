import React, { useState } from 'react';
import { 
  Calendar, FileText, Search, CreditCard, ChevronRight, UserPlus, Info, 
  Trash2, RefreshCw, Layers, CheckCircle2, AlertTriangle, ArrowRightLeft,
  X, ShieldCheck, Download, Plus, Clock, Bookmark
} from 'lucide-react';
import { Booking, RoomTypeInfo, BookingConfig, UserProfile, RoleType, RoomTypeId, GuestDetails } from '../types';

interface MemberPortalProps {
  currentUser: UserProfile;
  bookings: Booking[];
  rooms: RoomTypeInfo[];
  config: BookingConfig;
  onAddBooking: (booking: Booking) => void;
  onUpdateBooking: (booking: Booking) => void;
  onCancelBooking: (id: string, refund: number, charge: number) => void;
  onRescheduleBooking: (id: string, newIn: string, newOut: string, diff: number) => void;
}

export default function MemberPortal({
  currentUser,
  bookings,
  rooms,
  config,
  onAddBooking,
  onUpdateBooking,
  onCancelBooking,
  onRescheduleBooking
}: MemberPortalProps) {
  
  const [activeTab, setActiveTab] = useState<'hub' | 'book' | 'history'>('hub');
  
  // Real-time Availability & Booking States
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState<RoomTypeId>('cottage');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [extraPersons, setExtraPersons] = useState(0);
  
  // Guest Booking Details
  const [isGuestStay, setIsGuestStay] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestMobile, setGuestMobile] = useState('');
  const [govIdType, setGovIdType] = useState<'aadhaar' | 'passport' | 'driving_license' | 'pan'>('aadhaar');
  const [govIdNo, setGovIdNo] = useState('');
  const [idProofUploaded, setIdProofUploaded] = useState(false);
  const [idProofFileName, setIdProofFileName] = useState('');
  const [isUploadingProof, setIsUploadingProof] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Meal Plan Selection
  const [mealPlan, setMealPlan] = useState<'ep' | 'cp' | 'map' | 'ap'>('ep');

  // Interactive In-Suite Dining Tracker
  const [activeDiningBookingId, setActiveDiningBookingId] = useState<string | null>(null);
  const [diningQty, setDiningQty] = useState<{ [key: string]: number }>({});

  const simulateIdProofUpload = (fileName: string) => {
    setIsUploadingProof(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploadingProof(false);
          setIdProofUploaded(true);
          const ext = fileName.split('.').pop() || 'pdf';
          const preName = isGuestStay ? (guestName || 'guest') : currentUser.name;
          setIdProofFileName(`${govIdType}_proof_${preName.toLowerCase().replace(/\s+/g, '_')}.${ext}`);
          return 100;
        }
        return prev + 25;
      });
    }, 120);
  };
  
  // Payment methods selection
  const [payMethod, setPayMethod] = useState<'upi' | 'credit_card' | 'debit_card' | 'net_banking'>('credit_card');
  const [searchAvaFeedback, setSearchAvaFeedback] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [availableResult, setAvailableResult] = useState<boolean | null>(null);

  // Focus Booking and actions modals
  const [focusBooking, setFocusBooking] = useState<Booking | null>(null);
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [rescheduleIn, setRescheduleIn] = useState('');
  const [rescheduleOut, setRescheduleOut] = useState('');
  const [rescheduleErr, setRescheduleErr] = useState('');

  // Invoice display states
  const [selectedInvoice, setSelectedInvoice] = useState<Booking | null>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<Booking | null>(null);

  // Filter Bookings corresponding to current log-in user
  const userBookings = bookings.filter(b => b.userId === currentUser.id);
  const activeBookings = userBookings.filter(b => b.status === 'occupied' || b.status === 'approved');
  const historyBookings = userBookings.filter(b => b.status === 'cancelled' || b.status === 'checked_out');

  // Perform room check
  const handleVerifyAvailability = () => {
    if (!checkIn || !checkOut) {
      setSearchAvaFeedback('Please fill in both Stay dates.');
      return;
    }
    
    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);
    const today = new Date('2026-06-04');
    
    // Check-in validator
    const maxAdvanceDate = new Date(today);
    maxAdvanceDate.setDate(maxAdvanceDate.getDate() + config.advanceBookingDays);
    if (inDate > maxAdvanceDate) {
      setSearchAvaFeedback(`Error: Reservations can only be finalized within ${config.advanceBookingDays} Days in advance.`);
      setAvailableResult(false);
      return;
    }

    if (inDate < today) {
      setSearchAvaFeedback('Error: Check-In date cannot reside in the historic past.');
      setAvailableResult(false);
      return;
    }

    // Stay days limit validator
    const duration = Math.ceil((outDate.getTime() - inDate.getTime()) / (1000 * 3600 * 24));
    if (duration <= 0) {
      setSearchAvaFeedback('Error: Departure checkout must occur after checking-in.');
      setAvailableResult(false);
      return;
    }
    if (duration > config.maxStayDays) {
      setSearchAvaFeedback(`Error: Reservation exceeds maximum allowed stay length of ${config.maxStayDays} Nights.`);
      setAvailableResult(false);
      return;
    }

    setIsSearching(true);
    setSearchAvaFeedback(null);

    // Simulate database queries checking overlaps
    setTimeout(() => {
      setIsSearching(false);
      
      const targetRoom = rooms.find(r => r.id === selectedRoomId);
      if (!targetRoom) return;

      // Count matches overlapping the proposed date window
      const overlappingBookings = bookings.filter(b => {
        if (b.status === 'cancelled') return false;
        if (b.roomTypeId !== selectedRoomId) return false;
        return (checkIn >= b.checkIn && checkIn < b.checkOut) || 
               (checkOut > b.checkIn && checkOut <= b.checkOut) ||
               (b.checkIn >= checkIn && b.checkIn < checkOut);
      });

      const matchedOccupiedCount = overlappingBookings.length;
      const isAvailable = matchedOccupiedCount < targetRoom.maxRooms;

      setAvailableResult(isAvailable);
      if (isAvailable) {
        setSearchAvaFeedback(`Success: Selected ${targetRoom.name} is available. Maximum inventory: ${targetRoom.maxRooms}, Current Overlaps: ${matchedOccupiedCount}.`);
      } else {
        setSearchAvaFeedback(`Fully Reserved: All rows for ${targetRoom.name} are booked during these dates. Please adjust bounds.`);
      }
    }, 600);
  };

  // Create booking execution
  const executeBookingCreation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkIn || !checkOut) {
      alert("Please check availability bounds first.");
      return;
    }

    if (!idProofUploaded) {
      alert("Mandatory Registry Requirement: Please upload digital authorization proof scan of your Government photo identity document (Aadhaar, Passport, or Driving License) to complete this booking.");
      return;
    }

    if (!govIdNo) {
      alert("Mandatory Registry Requirement: Please provide your official Government ID serial number.");
      return;
    }

    const selectedRoom = rooms.find(r => r.id === selectedRoomId)!;
    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);
    const nightsCount = Math.ceil((outDate.getTime() - inDate.getTime()) / (1000 * 3600 * 24));

    // Dynamic Meal Plan configuration
    const mealPlanRates = { ep: 0, cp: 600, map: 1500, ap: 2500 };
    const mealPlanDailyRate = mealPlanRates[mealPlan];
    const totalMealPlanCost = mealPlanDailyRate * (adults + children) * nightsCount;

    // Fare metrics calculation
    const baseAmount = selectedRoom.tariff * nightsCount;
    const extraChargesAmount = extraPersons * config.extraPersonCharge * nightsCount;
    const subtotalWithMeals = baseAmount + extraChargesAmount + totalMealPlanCost;
    const computedTaxes = subtotalWithMeals * config.taxRate;
    const totalFare = subtotalWithMeals + computedTaxes;

    // Based on admin configured percentage: 25%, 50%, or 100%
    const computedAdvance = totalFare * (config.advancePaymentPercentage / 100);

    const refNo = `GHC-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newBooking: Booking = {
      id: `res-ui-${Date.now()}`,
      referenceNumber: refNo,
      checkIn,
      checkOut,
      roomTypeId: selectedRoomId,
      adults,
      children,
      extraPersons,
      baseTariff: baseAmount,
      taxes: computedTaxes,
      extraCharges: extraChargesAmount,
      totalAmount: totalFare,
      amountPaid: computedAdvance,
      advancePercentage: config.advancePaymentPercentage,
      status: 'approved',
      paymentStatus: 'completed',
      paymentMethod: payMethod,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      affiliatedClubName: currentUser.affiliatedClub,
      rcpMembershipNumber: currentUser.rcpMembershipNumber,
      timestamp: new Date().toISOString(),
      rescheduleHistory: [],
      mealPlan,
      mealPlanCost: totalMealPlanCost,
      diningOrders: [],
      foodCharges: 0,
      idProofFileName: idProofFileName
    };

    newBooking.guestDetails = {
      guestName: isGuestStay ? guestName : currentUser.name,
      mobileNumber: isGuestStay ? guestMobile : (currentUser.email || '1886-044-GHC'),
      govIdType,
      govIdNumber: govIdNo,
      idProofUploaded: true
    };

    onAddBooking(newBooking);
    
    // Clear check inputs
    setCheckIn('');
    setCheckOut('');
    setIsGuestStay(false);
    setGuestName('');
    setGuestMobile('');
    setGovIdNo('');
    setIdProofUploaded(false);
    setIdProofFileName('');
    setMealPlan('ep');
    setAvailableResult(null);
    setSearchAvaFeedback(null);
    
    // Trigger receipt view popup instantly to mock pristine PDF download
    setSelectedReceipt(newBooking);
    setActiveTab('hub');
  };

  const orderDiningItem = (b: Booking, itemName: string, itemPrice: number) => {
    const qty = diningQty[`${b.id}_${itemName}`] || 1;
    const itemCost = itemPrice * qty;
    
    const newOrder = {
      itemName,
      itemPrice,
      quantity: qty,
      orderedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };

    const updatedOrders = [...(b.diningOrders || []), newOrder];
    const updatedFoodCharges = (b.foodCharges || 0) + itemCost;
    const taxAddition = itemCost * config.taxRate;
    const finalAddition = itemCost + taxAddition;

    const updatedBooking: Booking = {
      ...b,
      diningOrders: updatedOrders,
      foodCharges: updatedFoodCharges,
      taxes: b.taxes + taxAddition,
      totalAmount: b.totalAmount + finalAddition
    };

    onUpdateBooking(updatedBooking);

    setDiningQty(prev => ({
      ...prev,
      [`${b.id}_${itemName}`]: 1
    }));

    alert(`🍽️ Room Service Dispatched: Placed order for ${qty}x ${itemName} (₹${itemCost.toLocaleString('en-IN')}) into Suite ${b.referenceNumber} register.`);
  };

  // Perform Reschedule Booking execution 
  const triggerRescheduleDateUpdate = () => {
    if (!rescheduleIn || !rescheduleOut) {
      setRescheduleErr('Please define stay boundaries.');
      return;
    }
    if (!focusBooking) return;

    const inDate = new Date(rescheduleIn);
    const outDate = new Date(rescheduleOut);
    const today = new Date('2026-06-04');

    if (inDate < today) {
      setRescheduleErr('Arrival cannot reside in the vintage past.');
      return;
    }

    const nights = Math.ceil((outDate.getTime() - inDate.getTime()) / (1000 * 3600 * 24));
    if (nights <= 0) {
      setRescheduleErr('Checkout must occur after checkin.');
      return;
    }

    if (nights > config.maxStayDays) {
      setRescheduleErr(`Reservations are constrained to a maximum of ${config.maxStayDays} nights.`);
      return;
    }

    // Confirm overlaps
    const roomInstance = rooms.find(r => r.id === focusBooking.roomTypeId)!;
    const potentialOverlaps = bookings.filter(b => {
      if (b.id === focusBooking.id) return false;
      if (b.status === 'cancelled') return false;
      if (b.roomTypeId !== focusBooking.roomTypeId) return false;
      return (rescheduleIn >= b.checkIn && rescheduleIn < b.checkOut) || 
             (rescheduleOut > b.checkIn && rescheduleOut <= b.checkOut);
    });

    if (potentialOverlaps.length >= roomInstance.maxRooms) {
      setRescheduleErr('Heritage rooms are fully booked for those dates. Please adjust bounds.');
      return;
    }

    // Success in calculation
    const currentNights = Math.ceil((new Date(focusBooking.checkOut).getTime() - new Date(focusBooking.checkIn).getTime()) / (1000 * 3600 * 24));
    const tariffDiff = roomInstance.tariff * (nights - currentNights);
    const extraPersonsDiff = focusBooking.extraPersons * config.extraPersonCharge * (nights - currentNights);
    const subTotalDiff = tariffDiff + extraPersonsDiff;
    const taxesDiff = subTotalDiff * config.taxRate;
    const finalDiffAmount = subTotalDiff + taxesDiff;

    onRescheduleBooking(focusBooking.id, rescheduleIn, rescheduleOut, finalDiffAmount);
    
    setIsRescheduleOpen(false);
    setFocusBooking(null);
    setRescheduleIn('');
    setRescheduleOut('');
  };

  // Trigger Booking Cancellation
  const executeBookingCancellation = () => {
    if (!focusBooking) return;
    
    // Policy check: If cancellation occurs within 72 hrs of checkin, overhead applies
    const checkInDate = new Date(focusBooking.checkIn);
    const anchorDate = new Date('2026-06-04');
    const hoursDiff = (checkInDate.getTime() - anchorDate.getTime()) / (1000 * 3600);

    let charge = 0;
    if (hoursDiff < 72) {
      charge = 1000; // standard overhead surcharge
    }

    const refund = Math.max(0, focusBooking.amountPaid - charge);
    onCancelBooking(focusBooking.id, refund, charge);

    setIsCancelConfirmOpen(false);
    setFocusBooking(null);
  };

  return (
    <div className="space-y-8 py-4" id="member-portal-wrapper">
      
      {/* Top Banner introducing Member Profile */}
      <div className="bg-white border border-brand-gold/25 rounded-xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-brand-gold uppercase block">Private Covenants Card</span>
          <h2 className="font-serif text-2xl text-brand-navy font-bold">{currentUser.name}</h2>
          <p className="text-gray-500 text-xs mt-0.5">
            {currentUser.role === 'rcp' 
              ? `RCP Envoy • Affiliated with: ${currentUser.affiliatedClub}` 
              : `Resident Club Member • Account: ${currentUser.memberId} • Card Expires: ${currentUser.clubCardExpiry}`}
          </p>
        </div>

        <div className="bg-brand-gold-light border border-brand-gold/30 px-5 py-3 rounded-lg flex items-center space-x-4">
          <div>
            <span className="block text-[9px] font-mono text-gray-500 uppercase">Accounts Due/Balance</span>
            <span className="font-serif text-lg font-bold text-brand-navy">
              {currentUser.role === 'rcp' ? 'Direct Settlement' : `₹ ${(currentUser.balance || 0).toLocaleString('en-IN')}`}
            </span>
          </div>
          <div className="text-right">
            <span className="block text-[8px] tracking-widest text-brand-gold uppercase font-mono">Bilateral Covenants</span>
            <span className="text-[11px] font-semibold text-green-700 bg-green-100/60 px-2 py-0.5 rounded border border-green-300">AUTHORIZED</span>
          </div>
        </div>
      </div>

      {/* Internal Navigation Tabs */}
      <div className="flex border-b border-gray-200" id="portal-navigation-tabs">
        <button
          onClick={() => setActiveTab('hub')}
          className={`px-5 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 font-sans transition-all flex items-center gap-1.5 ${
            activeTab === 'hub' ? 'border-brand-navy text-brand-navy font-bold' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
          id="btn-tab-hub"
        >
          <Bookmark className="h-4 w-4 text-brand-gold" />
          My Reservation Hub
        </button>
        <button
          onClick={() => setActiveTab('book')}
          className={`px-5 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 font-sans transition-all flex items-center gap-1.5 ${
            activeTab === 'book' ? 'border-brand-navy text-brand-navy font-bold' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
          id="btn-tab-book"
        >
          <Plus className="h-4 w-4 text-brand-gold" />
          Secure New Carriage
        </button>
      </div>

      {/* 1. Hub tab content */}
      {activeTab === 'hub' && (
        <div className="space-y-6" id="hub-view-container">
          
          {/* Active Bookings list */}
          <div className="bg-white rounded-xl border border-gray-150 shadow-sm">
            <div className="p-4 border-b border-gray-100 bg-[#FCFAF5] flex justify-between items-center">
              <h3 className="font-serif text-lg text-brand-navy font-bold">Upcoming & Active Reservations</h3>
              <span className="text-[10px] text-brand-gold bg-brand-navy px-2.5 py-1 rounded font-mono uppercase font-semibold">Active: {activeBookings.length}</span>
            </div>

            {activeBookings.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <Clock className="h-10 w-10 text-gray-300 mx-auto" />
                <p className="text-gray-500 text-xs">No active or upcoming bookings locked down currently.</p>
                <button 
                  onClick={() => setActiveTab('book')}
                  className="px-4 py-2 border border-brand-gold text-brand-navy text-xs uppercase tracking-wider font-semibold rounded hover:bg-gray-50 transition-colors"
                >
                  Book Heritage Suites
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {activeBookings.map(b => {
                  const room = rooms.find(r => r.id === b.roomTypeId)!;
                  const durationNights = Math.ceil((new Date(b.checkOut).getTime() - new Date(b.checkIn).getTime()) / (1000 * 3600 * 24));
                  
                  return (
                    <div key={b.id} className="p-6 hover:bg-gray-50/25 flex flex-col gap-4">
                      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                        
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-xs font-mono font-semibold text-brand-gold bg-brand-navy/10 px-2 py-0.5 rounded">
                              {b.referenceNumber}
                            </span>
                            <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                              b.status === 'occupied' ? 'bg-red-100 text-red-800' : 'bg-green-150 text-green-800 border border-green-200'
                            }`}>
                              ● {b.status === 'occupied' ? 'CHECKED-IN / IN HOUSE' : 'RESERVATION SECURED'}
                            </span>
                          </div>

                          <h4 className="font-serif text-lg text-brand-navy font-bold leading-tight">{room.name}</h4>
                          
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                            <span>📅 Entry: <strong>{b.checkIn}</strong> • Departure: <strong>{b.checkOut}</strong> ({durationNights} Nights)</span>
                            <span>👥 Occupancy: {b.adults} Adults {b.children > 0 && `, ${b.children} kids`} {b.extraPersons > 0 && `(+${b.extraPersons} Bed)`}</span>
                          </div>

                          {b.guestDetails && (
                            <div className="text-[11px] bg-brand-gold-light/40 border border-brand-gold/10 p-2 rounded max-w-md mt-1">
                              👤 Guest details: <strong>{b.guestDetails.guestName}</strong> • Phone: {b.guestDetails.mobileNumber} • ID: {b.guestDetails.govIdType.toUpperCase()} ({b.guestDetails.govIdNumber})
                            </div>
                          )}

                          {b.mealPlan && b.mealPlan !== 'ep' && (
                            <div className="text-[10px] font-mono font-bold text-brand-gold uppercase tracking-wider">
                              🍽️ Meal selection: {b.mealPlan.toUpperCase()} (Breakfast / Dinner pre-authorized)
                            </div>
                          )}

                          {b.diningOrders && b.diningOrders.length > 0 && (
                            <div className="mt-3 p-3 bg-brand-gold-light/20 border border-brand-gold/15 rounded-lg text-xs space-y-2 max-w-md animate-fadeIn">
                              <div className="font-semibold text-brand-navy border-b border-brand-gold/10 pb-1 flex justify-between items-center">
                                <span>🍽️ Suite Room Service Ledger ({b.diningOrders.length} Order{b.diningOrders.length > 1 ? 's' : ''})</span>
                                <span className="text-[10px] text-gray-550 font-mono font-bold uppercase">Meals Sum: ₹ {(b.foodCharges || 0).toLocaleString('en-IN')}</span>
                              </div>
                              <div className="space-y-1 font-mono text-[10px] leading-relaxed">
                                {b.diningOrders.map((ord, idx) => (
                                  <div key={idx} className="flex justify-between text-gray-700">
                                    <span>{ord.quantity}x {ord.itemName} ({ord.orderedAt})</span>
                                    <span>₹ {(ord.itemPrice * ord.quantity).toLocaleString('en-IN')}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Right Hand Actions & Pricing */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full lg:w-auto shrink-0 border-t border-gray-100 pt-4 lg:border-t-0 lg:pt-0">
                          <div className="text-left sm:text-right">
                            <span className="block text-[10px] uppercase font-mono text-gray-400">Total Charged (Incl Taxes)</span>
                            <span className="font-serif text-base font-bold text-brand-navy">₹ {b.totalAmount.toLocaleString('en-IN')}</span>
                            <span className="block text-[10px] text-green-700">Paid: ₹ {b.amountPaid.toLocaleString('en-IN')} ({b.advancePercentage}%)</span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => setSelectedInvoice(b)}
                              className="p-2 border border-gray-200 text-gray-600 rounded bg-white hover:bg-gray-50 hover:text-brand-navy"
                              title="Invoice Summary Statement"
                            >
                              <FileText className="h-4 w-4" />
                            </button>
                            
                            <button
                              onClick={() => setSelectedReceipt(b)}
                              className="p-2 border border-blue-200 text-brand-royal rounded bg-blue-50 hover:bg-blue-100"
                              title="Payment Receipt Proof"
                            >
                              <CreditCard className="h-4 w-4" />
                            </button>

                            {b.status === 'occupied' && (
                              <button
                                onClick={() => setActiveDiningBookingId(activeDiningBookingId === b.id ? null : b.id)}
                                className={`px-2.5 py-1.5 border rounded text-[11px] uppercase font-bold flex items-center gap-1.5 transition-all ${
                                  activeDiningBookingId === b.id 
                                    ? 'bg-brand-navy text-brand-gold border-brand-gold shadow-sm' 
                                    : 'bg-[#FCFAF5] hover:bg-brand-gold-light text-brand-navy border-brand-gold/40'
                                }`}
                              >
                                🍽️ Room Service
                              </button>
                            )}

                            <button
                              onClick={() => {
                                setRescheduleIn(b.checkIn);
                                setRescheduleOut(b.checkOut);
                                setFocusBooking(b);
                                setRescheduleErr('');
                                setIsRescheduleOpen(true);
                              }}
                              className="px-3 py-1.5 border border-brand-gold text-brand-navy text-[11px] uppercase font-semibold rounded bg-white hover:bg-brand-gold-light/40 flex items-center gap-1"
                            >
                              <ArrowRightLeft className="h-3 w-3" /> Reschedule
                            </button>

                            <button
                              onClick={() => {
                                setFocusBooking(b);
                                setIsCancelConfirmOpen(true);
                              }}
                              className="p-1 px-2 border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 hover:text-red-800 rounded text-[11px] uppercase"
                              title="Cancel Reservation Safeguard"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>

                      </div>

                      {/* Interactive Chamber Dining Order segment */}
                      {b.status === 'occupied' && activeDiningBookingId === b.id && (
                        <div className="p-4 bg-[#FCFAF5] border border-brand-gold/30 rounded-xl space-y-4 animate-fadeIn w-full">
                          <div className="flex justify-between items-center border-b border-brand-gold/15 pb-2">
                            <div>
                              <span className="text-[9px] uppercase tracking-wider text-brand-gold font-mono block">Grand Heritage Kitchens</span>
                              <h5 className="font-serif text-sm font-bold text-brand-navy">Exquisite Private Suite Room Service Menu</h5>
                            </div>
                            <span className="text-[10px] text-gray-400 font-mono italic">Delivered on fine silver within 25 min</span>
                          </div>

                          {/* Curated list of colonial delicacies */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {[
                              { name: "Royal Mulligatawny Shurva", desc: "Traditional Indian spiced lentil & chicken broth with lime", price: 350 },
                              { name: "GHC Private Club Sandwich", desc: "Double-decker toasted bread, bacon, grilled chicken, egg", price: 450 },
                              { name: "Anglo-Indian Railway Lamb Curry", desc: "Classic robust mutton cooked slow with classic spices and baked Naan", price: 780 },
                              { name: "Victoria Sconery Tea Tray", desc: "Warm English scones served with imported Devon clotted cream & jam", price: 400 },
                              { name: "Aged Estate Darjeeling Tea Infusion", desc: "Harvested single-source tea leaves served on premium silver tea sets", price: 250 },
                              { name: "Covenant Botanical Gin & Tonic", desc: "Private botanist distillates prepared by premium in-house mixologists", price: 450 }
                            ].map((item, id) => {
                              const countKey = `${b.id}_${item.name}`;
                              const qty = diningQty[countKey] || 1;
                              return (
                                <div key={id} className="p-3 bg-white border border-gray-150 rounded-lg flex flex-col justify-between space-y-2">
                                  <div>
                                    <div className="flex justify-between items-start">
                                      <span className="text-xs font-bold text-brand-navy">{item.name}</span>
                                      <span className="text-xs font-mono font-bold text-brand-gold">₹ {item.price}</span>
                                    </div>
                                    <span className="text-[10px] text-gray-400 block leading-normal mt-0.5">{item.desc}</span>
                                  </div>

                                  <div className="flex justify-between items-center border-t border-gray-100 pt-2 shrink-0">
                                    <div className="flex items-center space-x-2">
                                      <button 
                                        type="button"
                                        onClick={() => setDiningQty(prev => ({ ...prev, [countKey]: Math.max(1, qty - 1) }))}
                                        className="text-xs px-1.5 py-0.5 bg-gray-100 border text-gray-600 rounded hover:bg-gray-200"
                                      >
                                        -
                                      </button>
                                      <span className="text-xs font-semibold font-mono w-4 text-center">{qty}</span>
                                      <button 
                                        type="button"
                                        onClick={() => setDiningQty(prev => ({ ...prev, [countKey]: qty + 1 }))}
                                        className="text-xs px-1.5 py-0.5 bg-gray-100 border text-gray-600 rounded hover:bg-gray-200"
                                      >
                                        +
                                      </button>
                                    </div>
                                    
                                    <button
                                      type="button"
                                      onClick={() => orderDiningItem(b, item.name, item.price)}
                                      className="py-1 px-2.5 bg-brand-navy border border-brand-gold text-brand-gold hover:bg-brand-navy/95 text-[10px] uppercase font-bold rounded tracking-wide font-mono transition-all"
                                    >
                                      Order Suite Delivery
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Historical Record Log */}
          <div className="bg-white rounded-xl border border-gray-150 shadow-sm">
            <div className="p-4 border-b border-gray-100 bg-[#FCFAF5]">
              <h3 className="font-serif text-lg text-brand-navy font-bold">Historical Reservation logs</h3>
            </div>

            {historyBookings.length === 0 ? (
              <p className="p-6 text-gray-400 text-xs text-center font-mono">No historical departures or cancellations registered on record.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {historyBookings.map(b => {
                  const room = rooms.find(r => r.id === b.roomTypeId)!;
                  return (
                    <div key={b.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-mono font-bold text-gray-500">{b.referenceNumber}</span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded-full uppercase tracking-wider font-semibold ${
                            b.status === 'checked_out' ? 'bg-gray-100 text-gray-700' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {b.status === 'checked_out' ? 'Checked-Out' : 'Cancelled'}
                          </span>
                        </div>
                        <h4 className="text-sm font-semibold text-gray-800 mt-1">{room.name}</h4>
                        <span className="text-[11px] text-gray-400">Timeline: {b.checkIn} to {b.checkOut} ({Math.ceil((new Date(b.checkOut).getTime() - new Date(b.checkIn).getTime()) / (1000 * 3600 * 24))} nights)</span>
                      </div>

                      <div className="text-right flex items-center space-x-3">
                        <div className="text-xs text-gray-500">
                          <span>Paid: <strong>₹ {b.amountPaid.toLocaleString('en-IN')}</strong></span>
                          {b.cancellationHistory && <span className="block text-red-500">Penalty: ₹{b.cancellationHistory.cancellationCharge} (Refunded: ₹{b.cancellationHistory.refundAmount})</span>}
                        </div>
                        <button
                          onClick={() => setSelectedInvoice(b)}
                          className="p-1.5 border border-gray-200 text-gray-500 rounded hover:text-black"
                          title="View Inactive Statement"
                        >
                          <FileText className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      )}

      {/* 2. New Booking form tab content */}
      {activeTab === 'book' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="securing-carriage-view">
          
          {/* Reservation Widget Inputs */}
          <form onSubmit={executeBookingCreation} className="lg:col-span-2 bg-white rounded-xl border border-gray-150 p-6 space-y-6 shadow-sm">
            <div className="border-b border-gray-100 pb-3">
              <h3 className="font-serif text-xl font-bold text-brand-navy">Secure Suite Reservation Carriage</h3>
              <p className="text-xs text-gray-400 mt-1">Specify room category and occupant profiles to verify and finalize deposit.</p>
            </div>

            {/* Check Room Options */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Check-In</label>
                <input 
                  type="date"
                  required
                  min="2026-06-04"
                  value={checkIn}
                  onChange={e => { setCheckIn(e.target.value); setAvailableResult(null); }}
                  className="w-full text-xs px-3 py-2 bg-gray-50 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold"
                  id="book-in"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Check-Out</label>
                <input 
                  type="date"
                  required
                  min={checkIn || "2026-06-04"}
                  value={checkOut}
                  onChange={e => { setCheckOut(e.target.value); setAvailableResult(null); }}
                  className="w-full text-xs px-3 py-2 bg-gray-50 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold"
                  id="book-out"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Covenant Suite</label>
                <select
                  value={selectedRoomId}
                  onChange={e => { setSelectedRoomId(e.target.value as RoomTypeId); setAvailableResult(null); }}
                  className="w-full text-xs px-2 py-2 bg-gray-50 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold"
                  id="book-room-id"
                >
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>{r.name} (₹{r.tariff}/N)</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-between items-center bg-gray-50 p-3 rounded border border-gray-200">
              <span className="text-[11px] text-gray-600 font-medium">Verify live inventory first prior to filing details:</span>
              <button
                type="button"
                onClick={handleVerifyAvailability}
                disabled={isSearching}
                className="px-4 py-1.5 bg-brand-navy hover:bg-brand-navy/95 border border-brand-gold/40 text-brand-gold text-[10px] uppercase font-bold tracking-wider rounded transition-all"
                id="btn-verify-inv"
              >
                {isSearching ? 'Querying...' : 'Verify Availability'}
              </button>
            </div>

            {searchAvaFeedback && (
              <div className={`p-3 rounded text-xs leading-relaxed flex items-center gap-2 ${
                availableResult === true 
                  ? 'bg-green-50 border border-green-200 text-green-700' 
                  : availableResult === false 
                    ? 'bg-red-50 border border-red-200 text-red-700' 
                    : 'bg-brand-gold-light border border-brand-gold/20 text-brand-navy'
              }`}>
                <Info className="h-4 w-4 shrink-0" />
                <span>{searchAvaFeedback}</span>
              </div>
            )}

            {/* Occupants configuration */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-gray-100">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Adults Count (Max 2)</label>
                <select
                  value={adults}
                  onChange={e => setAdults(Number(e.target.value))}
                  className="w-full text-xs px-2 py-2 bg-gray-50 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold"
                  id="book-adult-count"
                >
                  <option value="1">1 Adult</option>
                  <option value="2">2 Adults</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Children Count (Max 2)</label>
                <select
                  value={children}
                  onChange={e => setChildren(Number(e.target.value))}
                  className="w-full text-xs px-2 py-2 bg-gray-50 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold"
                  id="book-child-count"
                >
                  <option value="0">Zero Kids</option>
                  <option value="1">1 Child</option>
                  <option value="2">2 Children</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Extra Person Rollaway</label>
                <select
                  value={extraPersons}
                  onChange={e => setExtraPersons(Number(e.target.value))}
                  className="w-full text-xs px-2 py-2 bg-gray-50 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold"
                  id="book-extra-count"
                >
                  <option value="0">None</option>
                  <option value="1">1 Extra Bed (+₹{config.extraPersonCharge}/N)</option>
                </select>
              </div>
            </div>

            {/* Meal Plan selection */}
            <div className="pt-4 border-t border-gray-100 space-y-3" id="meal-plan-selection-block">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono tracking-wider font-semibold text-brand-navy uppercase">🍽️ Heritage Diner Plan Selection</h4>
                <span className="text-[10px] bg-[#FCFAF5] border border-brand-gold/25 text-brand-navy px-1.5 py-0.5 rounded font-mono font-bold uppercase">18% GST Appends</span>
              </div>
              <p className="text-[10px] text-gray-400 -mt-1 leading-normal">
                Indulge in our historically preserved dining menus custom curated by legacy club chefs. Tariff is calculated per occupant per night stay.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div 
                  onClick={() => setMealPlan('ep')}
                  className={`p-3 border rounded-lg cursor-pointer transition-all ${
                    mealPlan === 'ep' ? 'border-brand-gold bg-[#FCFAF5] shadow-sm font-bold text-brand-navy' : 'border-gray-200 hover:bg-gray-55'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-brand-navy">European Plan (EP)</span>
                    <span className="text-[10px] font-mono text-gray-400 italic">Included</span>
                  </div>
                  <span className="text-[10px] text-gray-405 block line-clamp-2 leading-relaxed">Standard elegant colonial stay experience without culinary inclusions. Room-only rate applies.</span>
                </div>

                <div 
                  onClick={() => setMealPlan('cp')}
                  className={`p-3 border rounded-lg cursor-pointer transition-all ${
                    mealPlan === 'cp' ? 'border-brand-gold bg-[#FCFAF5] shadow-sm font-bold text-brand-navy' : 'border-gray-200 hover:bg-gray-55'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-brand-navy">Continental Royal Plan (CP)</span>
                    <span className="text-[10px] font-mono text-brand-gold font-bold">₹ 600 /N /occupant</span>
                  </div>
                  <span className="text-[10px] text-gray-405 block line-clamp-2 leading-relaxed">Exquisite high-class continental breakfast buffet served daily in Victoria Veranda conservatory.</span>
                </div>

                <div 
                  onClick={() => setMealPlan('map')}
                  className={`p-3 border rounded-lg cursor-pointer transition-all ${
                    mealPlan === 'map' ? 'border-brand-gold bg-[#FCFAF5] shadow-sm font-bold text-brand-navy' : 'border-gray-200 hover:bg-gray-55'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-brand-navy">Modified Colonial Plan (MAP)</span>
                    <span className="text-[10px] font-mono text-brand-gold font-bold">₹ 1,500 /N /occupant</span>
                  </div>
                  <span className="text-[10px] text-gray-405 block line-clamp-2 leading-relaxed">Bespoke hot morning breakfast paired with either a multi-course historic luncheon or traditional dinner.</span>
                </div>

                <div 
                  onClick={() => setMealPlan('ap')}
                  className={`p-3 border rounded-lg cursor-pointer transition-all ${
                    mealPlan === 'ap' ? 'border-brand-gold bg-[#FCFAF5] shadow-sm font-bold text-brand-navy' : 'border-gray-200 hover:bg-gray-55'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-brand-navy">Imperial Coterie Plan (AP)</span>
                    <span className="text-[10px] font-mono text-brand-gold font-bold">₹ 2,500 /N /occupant</span>
                  </div>
                  <span className="text-[10px] text-gray-405 block line-clamp-2 leading-relaxed">Full culinary freedom: unlimited gourmet breakfasts, high tea plates, lavish lunch buffet & dinner.</span>
                </div>
              </div>
            </div>

            {/* Mandatory Identity Document Registry */}
            <div className="pt-4 border-t border-gray-100 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono tracking-wider font-semibold text-brand-navy uppercase">🛡️ Government Guest/Member Registry Card</h4>
                <span className="text-[9px] font-serif bg-red-50 text-red-700 px-2 py-0.5 border border-red-200 uppercase font-bold rounded">Strictly Required</span>
              </div>
              <p className="text-[10px] text-gray-400 -mt-2 leading-relaxed">
                By overnight club bylaws, all guests and members staying at the Estate must supply digital scans of official photo identification.
              </p>

              {/* Stay Type Selection */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setIsGuestStay(false)}
                  className={`py-2 border rounded-md text-xs transition-all flex items-center justify-center gap-2 ${
                    !isGuestStay 
                      ? 'border-brand-gold bg-[#FCFAF5] text-brand-navy font-bold shadow-sm' 
                      : 'border-gray-200 hover:bg-gray-50 text-gray-500'
                  }`}
                  id="tab-stay-self"
                >
                  👤 Stay is for Myself
                </button>
                <button
                  type="button"
                  onClick={() => setIsGuestStay(true)}
                  className={`py-2 border rounded-md text-xs transition-all flex items-center justify-center gap-2 ${
                    isGuestStay 
                      ? 'border-brand-gold bg-[#FCFAF5] text-brand-navy font-bold shadow-sm' 
                      : 'border-gray-200 hover:bg-gray-50 text-gray-500'
                  }`}
                  id="tab-stay-guest"
                >
                  🧑🏼‍💼 Stay is for Sponsored Guest
                </button>
              </div>

              <div className="bg-[#FAF9F5] p-4 border border-gray-200 rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fadeIn">
                <div className="sm:col-span-2">
                  <h5 className="text-[10px] font-mono tracking-wider font-bold text-brand-navy uppercase">Stayer Registration details</h5>
                </div>

                {isGuestStay ? (
                  <>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Guest Legitimate Name</label>
                      <input 
                        type="text"
                        required={isGuestStay}
                        placeholder="e.g. Dr. Harish Prasad"
                        value={guestName}
                        onChange={e => setGuestName(e.target.value)}
                        className="w-full text-xs px-3 py-2 bg-white border border-gray-300 rounded outline-none focus:ring-1 focus:ring-brand-gold"
                        id="guest-spec-name"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Registered Contact Mobile</label>
                      <input 
                        type="tel"
                        required={isGuestStay}
                        placeholder="e.g. +91 9988223344"
                        value={guestMobile}
                        onChange={e => setGuestMobile(e.target.value)}
                        className="w-full text-xs px-3 py-2 bg-white border border-gray-300 rounded outline-none focus:ring-1 focus:ring-brand-gold"
                        id="guest-spec-phone"
                      />
                    </div>
                  </>
                ) : (
                  <div className="sm:col-span-2 p-3 bg-brand-gold-light/40 border border-brand-gold/15 rounded text-[11px] text-gray-750 flex justify-between items-center">
                    <div>
                      <span>Primary Stayer Name: <strong>{currentUser.name}</strong> ({currentUser.memberId || 'REC-RCP_VISITOR'})</span>
                      <span className="block text-[9px] text-gray-500 mt-0.5">Primary host assumes strict decorum accountability and checkout settlement.</span>
                    </div>
                    <span className="text-[9px] font-mono tracking-wide text-brand-gold uppercase font-bold px-1 py-0.5 bg-white border border-brand-gold/20 rounded">Club Member Account</span>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Authorized ID Type</label>
                  <select
                    value={govIdType}
                    onChange={e => setGovIdType(e.target.value as any)}
                    className="w-full text-xs px-2 py-2 bg-white border border-gray-300 rounded"
                    id="guest-spec-id"
                  >
                    <option value="aadhaar">Aadhaar Card (National ID)</option>
                    <option value="passport">Foreign Passport / Diplomatic Proof</option>
                    <option value="driving_license">Indian Driving License</option>
                    <option value="pan">Permanent Account Number (PAN Card)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Official ID Serial Number</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. 5431-2940-1049"
                    value={govIdNo}
                    onChange={e => setGovIdNo(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-white border border-gray-300 rounded outline-none focus:ring-1 focus:ring-brand-gold"
                    id="guest-spec-id-no"
                  />
                </div>

                <div className="sm:col-span-2 border-t border-gray-200 pt-3">
                  <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Upload Digital ID Document Scan (Mandatory)</label>
                  
                  {/* Drag and Drop dropzone container */}
                  <div 
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      if (file) {
                        simulateIdProofUpload(file.name);
                      }
                    }}
                    onClick={() => document.getElementById('id-doc-uploader')?.click()}
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                      idProofUploaded 
                        ? 'border-green-300 bg-green-50/20 text-green-800' 
                        : isUploadingProof 
                          ? 'border-brand-gold bg-brand-gold-light/20 text-brand-navy' 
                          : 'border-brand-gold/30 hover:border-brand-gold bg-white hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    <input 
                      type="file" 
                      id="id-doc-uploader" 
                      accept="image/*,application/pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          simulateIdProofUpload(file.name);
                        }
                      }}
                      className="hidden" 
                    />
                    
                    {isUploadingProof ? (
                      <div className="space-y-2 select-none">
                        <RefreshCw className="h-6 w-6 text-brand-navy animate-spin mx-auto" />
                        <span className="block text-xs font-semibold">Encrypting & Uploading doc proofs...</span>
                        <div className="w-full max-w-xs bg-gray-200 rounded-full h-1.5 mx-auto overflow-hidden">
                          <div className="bg-brand-gold h-1.5 rounded-full transition-all duration-150" style={{ width: `${uploadProgress}%` }} />
                        </div>
                      </div>
                    ) : idProofUploaded ? (
                      <div className="space-y-1 select-none">
                        <ShieldCheck className="h-7 w-7 text-green-600 mx-auto animate-bounce" />
                        <span className="block text-xs font-bold text-green-700">Digital ID Scan Uploaded & Validated!</span>
                        <span className="block text-[10px] text-gray-500 italic font-mono">{idProofFileName || 'id_proof_attached2026.pdf'} • Limit Checked</span>
                      </div>
                    ) : (
                      <div className="space-y-1 select-none">
                        <span className="block text-[22px] mb-0.5">📁</span>
                        <span className="block text-xs font-semibold text-brand-navy">Drag & Drop ID Scan here or click to select file</span>
                        <span className="block text-[10px] text-gray-400">Accepts JPEG, PNG or PDF formats up to 4MB</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Online payment config */}
            <div className="pt-4 border-t border-gray-100 space-y-4">
              <h4 className="text-xs font-mono tracking-wider font-semibold text-brand-navy uppercase">Secure Settled Payment Method</h4>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => setPayMethod('upi')}
                  className={`p-3 border rounded text-center transition-all ${
                    payMethod === 'upi' 
                      ? 'border-brand-gold bg-brand-gold-light text-brand-navy font-bold' 
                      : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                  }`}
                  id="pay-upi"
                >
                  <span className="block text-xs font-semibold">⚡ UPI / QR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPayMethod('credit_card')}
                  className={`p-3 border rounded text-center transition-all ${
                    payMethod === 'credit_card' 
                      ? 'border-brand-gold bg-brand-gold-light text-brand-navy font-bold' 
                      : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                  }`}
                  id="pay-credit"
                >
                  <span className="block text-xs font-semibold">💳 Credit Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPayMethod('debit_card')}
                  className={`p-3 border rounded text-center transition-all ${
                    payMethod === 'debit_card' 
                      ? 'border-brand-gold bg-brand-gold-light text-brand-navy font-bold' 
                      : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                  }`}
                  id="pay-debit"
                >
                  <span className="block text-xs font-semibold">Debit Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPayMethod('net_banking')}
                  className={`p-3 border rounded text-center transition-all ${
                    payMethod === 'net_banking' 
                      ? 'border-brand-gold bg-brand-gold-light text-brand-navy font-bold' 
                      : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                  }`}
                  id="pay-net"
                >
                  <span className="block text-xs font-semibold">🏦 Net Banking</span>
                </button>
              </div>
            </div>

            {/* Submission Section */}
            <div className="pt-4 border-t border-gray-150 flex flex-col sm:flex-row justify-between items-center gap-4">
              <span className="text-[11px] text-gray-400 font-mono">
                🛡️ Certified safe by Grand Heritage Core Secretary Desk. Keys generated client-side.
              </span>
              <button
                type="submit"
                disabled={availableResult !== true}
                className="px-6 py-3 bg-brand-navy hover:bg-brand-navy/95 border border-brand-gold text-brand-gold text-xs font-bold uppercase tracking-widest rounded transition-all shadow disabled:opacity-50 disabled:cursor-not-allowed"
                id="btn-confirm-booking"
              >
                File & Settle Payment Deposit
              </button>
            </div>

          </form>

          {/* Pricing Estimation statement card */}
          <div className="bg-[#FCFAF5] border border-brand-gold/30 rounded-xl p-6 self-start space-y-6 shadow-sm">
            <div>
              <span className="text-[9px] font-mono tracking-wider text-brand-gold uppercase block">Reservation Summary</span>
              <h3 className="font-serif text-xl text-brand-navy font-bold">Estimated Cost Details</h3>
            </div>

            {(!checkIn || !checkOut) ? (
              <p className="text-xs text-gray-500 font-mono italic text-center py-12">Select stay dates on the left form to calculate exact billings.</p>
            ) : (
              <div className="space-y-4" id="calc-breakdown-details">
                {(() => {
                  const room = rooms.find(r => r.id === selectedRoomId);
                  if (!room) return null;
                  const inDate = new Date(checkIn);
                  const outDate = new Date(checkOut);
                  const nights = Math.max(0, Math.ceil((outDate.getTime() - inDate.getTime()) / (1000 * 3600 * 24)));
                  const basePrice = room.tariff * nights;
                  const extraPrice = extraPersons * config.extraPersonCharge * nights;
                  
                  // Meal Plan computation
                  const mealPlanRates = { ep: 0, cp: 600, map: 1500, ap: 2500 };
                  const mealPlanDailyRate = mealPlanRates[mealPlan];
                  const totalMealIncurred = mealPlanDailyRate * (adults + children) * nights;

                  const totalTariffs = basePrice + extraPrice + totalMealIncurred;
                  const taxAmount = totalTariffs * config.taxRate;
                  const finalReceiptTotal = totalTariffs + taxAmount;
                  
                  // Calculated based on configurable percent:
                  const advanceDue = finalReceiptTotal * (config.advancePaymentPercentage / 100);

                  return (
                    <>
                      <div className="space-y-2 border-b border-gray-200 pb-3">
                        <div className="flex justify-between text-xs text-gray-600">
                          <span>Suite Type</span>
                          <span className="font-semibold text-brand-navy">{room.name}</span>
                        </div>
                        <div className="flex justify-between text-xs text-gray-650">
                          <span>Nightly Tariff</span>
                          <span className="font-semibold">₹ {room.tariff.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between text-xs text-gray-600">
                          <span>Duration Nights</span>
                          <span className="font-semibold">{nights} Night{nights > 1 ? 's' : ''}</span>
                        </div>
                      </div>

                      <div className="space-y-2 border-b border-gray-200 pb-3">
                        <div className="flex justify-between text-xs text-brand-navy font-medium">
                          <span>Base Room Total</span>
                          <span>₹ {basePrice.toLocaleString('en-IN')}</span>
                        </div>
                        {extraPrice > 0 && (
                          <div className="flex justify-between text-xs text-gray-600">
                            <span>Bed rollaway ({extraPersons} extra × {nights} nights)</span>
                            <span>₹ {extraPrice.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        {totalMealIncurred > 0 && (
                          <div className="flex justify-between text-xs text-gray-600">
                            <span className="capitalize">Meal Plan Plan ({mealPlan})</span>
                            <span>₹ {totalMealIncurred.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-xs text-gray-600">
                          <span>Taxes ({config.taxRate * 100}% SGST/CGST)</span>
                          <span>₹ {taxAmount.toLocaleString('en-IN')}</span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-brand-navy font-bold py-1">
                        <span className="text-sm font-serif">Estimated Total</span>
                        <span className="text-lg font-serif">₹ {finalReceiptTotal.toLocaleString('en-IN')}</span>
                      </div>

                      {/* Configurable Advance Settle Details */}
                      <div className="bg-brand-gold-light/60 border border-brand-gold/25 p-3 rounded-lg space-y-1.5">
                        <div className="flex justify-between text-[11px] text-brand-navy font-bold">
                          <span>Advance Payable Due ({config.advancePaymentPercentage}%)</span>
                          <span>₹ {advanceDue.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between text-[10px] text-gray-500">
                          <span>Bal to Settle on Departure</span>
                          <span>₹ {(finalReceiptTotal - advanceDue).toLocaleString('en-IN')}</span>
                        </div>
                        <p className="text-[9px] text-brand-gold font-mono tracking-wide leading-normal border-t border-brand-gold/15 pt-1.5 uppercase">
                          *Advance percentage is actively managed by administrative desk configs
                        </p>
                      </div>

                      {availableResult !== true && (
                        <div className="p-3 bg-red-50 text-red-700 text-[10px] uppercase font-bold text-center border border-red-200 rounded">
                          ⚠️ QUERY Live Availability FIRST BEFORE PAYMENT
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            )}
          </div>

        </div>
      )}

      {/* Invoice Detail simulated modal popup */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-brand-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white max-w-xl w-full rounded-xl overflow-hidden shadow-2xl border-t-8 border-brand-navy p-8 space-y-6 relative">
            <button 
              onClick={() => setSelectedInvoice(null)}
              className="absolute right-4 top-4 text-gray-500 hover:text-black font-semibold text-lg"
              id="btn-inv-close"
            >
              ✕
            </button> They can close that.
            
            {/* Header branding */}
            <div className="border-b border-gray-200 pb-4 text-center">
              <span className="text-xs uppercase tracking-widest text-brand-gold font-mono leading-none">GRAND HERITAGE REGISTRY</span>
              <h3 className="font-serif text-2xl text-brand-navy font-bold font-heading">TAX INVOICE STATEMENT</h3>
              <p className="text-[10px] text-gray-400 font-mono uppercase mt-1">Invoice Ref: INV-{selectedInvoice.referenceNumber}</p>
            </div>

            {/* Bill details */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="block text-gray-400 uppercase font-mono text-[9px]">Issued To Member</span>
                <span className="font-semibold text-brand-navy">{selectedInvoice.userName}</span>
                <span className="block text-gray-500 italic">Role: {selectedInvoice.userRole.toUpperCase()}</span>
                {selectedInvoice.affiliatedClubName && <span className="block text-gray-500">Club: {selectedInvoice.affiliatedClubName}</span>}
              </div>
              <div className="text-right">
                <span className="block text-gray-400 uppercase font-mono text-[9px]">Transaction Timestamp</span>
                <span>{selectedInvoice.timestamp.split('T')[0]}</span>
                <span className="block text-[10px] text-brand-gold">Authorized: SECRETARY</span>
              </div>
            </div>

            {/* Line items list */}
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-300 text-gray-500 uppercase font-mono text-[10px]">
                  <th className="py-2">Inclusion / Item Detail</th>
                  <th className="py-2 text-right">Fare calculation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="py-2">
                    <span className="font-semibold text-brand-navy">Suite Lodging Accommodations</span>
                    <span className="block text-[10px] text-gray-500">Stay bounds: {selectedInvoice.checkIn} to {selectedInvoice.checkOut}</span>
                  </td>
                  <td className="py-2 text-right">₹ {selectedInvoice.baseTariff.toLocaleString('en-IN')}</td>
                </tr>
                {selectedInvoice.extraCharges > 0 && (
                  <tr>
                    <td className="py-2">
                      <span className="font-semibold text-brand-navy">Rollaway Extra Bed Fees</span>
                      <span className="block text-[10px] text-gray-500">{selectedInvoice.extraPersons} Bed Surcharge</span>
                    </td>
                    <td className="py-2 text-right">₹ {selectedInvoice.extraCharges.toLocaleString('en-IN')}</td>
                  </tr>
                )}
                {selectedInvoice.mealPlanCost !== undefined && selectedInvoice.mealPlanCost > 0 && (
                  <tr>
                    <td className="py-2">
                      <span className="font-semibold text-brand-navy">Pre-authorized Diner Plan ({selectedInvoice.mealPlan?.toUpperCase()})</span>
                      <span className="block text-[10px] text-gray-550">Fixed luxury culinary cover fee</span>
                    </td>
                    <td className="py-2 text-right">₹ {selectedInvoice.mealPlanCost.toLocaleString('en-IN')}</td>
                  </tr>
                )}
                {selectedInvoice.foodCharges !== undefined && selectedInvoice.foodCharges > 0 && (
                  <tr>
                    <td className="py-2">
                      <span className="font-semibold text-brand-navy">Chamber Room Service Cuisine Ledger</span>
                      <span className="block text-[10px] text-gray-550">{selectedInvoice.diningOrders?.length} itemized deliveries posted</span>
                    </td>
                    <td className="py-2 text-right">₹ {selectedInvoice.foodCharges.toLocaleString('en-IN')}</td>
                  </tr>
                )}
                <tr>
                  <td className="py-2">
                    <span className="font-semibold text-gray-500">Hospitality SGST / CGST Tax (18%)</span>
                    <span className="block text-[10px] text-gray-400">Standard GST regulatory appends</span>
                  </td>
                  <td className="py-2 text-right">₹ {selectedInvoice.taxes.toLocaleString('en-IN')}</td>
                </tr>
              </tbody>
            </table>

            {/* Total */}
            <div className="bg-gray-50 p-4 rounded border border-gray-200 flex justify-between items-center text-brand-navy">
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-gray-400">Grand Total Invoice Code</span>
                <span className="text-xs uppercase font-mono">(Inclusive of standard taxes)</span>
              </div>
              <span className="font-serif text-xl font-bold">₹ {selectedInvoice.totalAmount.toLocaleString('en-IN')}</span>
            </div>

            {/* Download Simulation */}
            <div className="flex gap-4">
              <button 
                onClick={() => {
                  alert("Invoice Statement compilation completed! Dispatched PDF format to browser stream safely.");
                  setSelectedInvoice(null);
                }}
                className="flex-1 py-2.5 bg-brand-navy text-brand-gold text-xs uppercase font-semibold tracking-wider rounded border border-brand-gold/30 flex items-center justify-center gap-1.5"
                id="btn-inv-download"
              >
                <Download className="h-4 w-4" /> Download PDF Invoice
              </button>
              <button 
                onClick={() => setSelectedInvoice(null)}
                className="py-2.5 px-4 bg-gray-50 text-gray-650 text-xs border border-gray-200 uppercase rounded font-semibold hover:bg-gray-100"
              >
                Dismiss Statement
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Payment Receipt Simulated popup */}
      {selectedReceipt && (
        <div className="fixed inset-0 bg-brand-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-[#FCFAF5] max-w-md w-full rounded-xl overflow-hidden shadow-2xl border-2 border-brand-gold p-8 space-y-6 relative select-none">
            
            {/* Header branding */}
            <div className="border-b border-brand-gold/30 pb-4 text-center">
              <span className="text-[10px] tracking-widest text-[#D4AF37] font-mono block">THE GRAND HERITAGE COVENANT</span>
              <h3 className="font-serif text-2xl font-bold text-brand-navy mt-1">OFFICIAL PAYMENT RECEIPT</h3>
              <p className="text-[9px] uppercase font-mono text-gray-400 mt-1">Receipt Ref: REC-{selectedReceipt.referenceNumber}</p>
            </div>

            <div className="p-4 bg-green-50 rounded border border-green-200 space-y-2">
              <div className="flex justify-between text-xs text-green-800">
                <span>Receipt Status</span>
                <span className="font-bold">● SETTLED DEPOSIT APPROVED</span>
              </div>
              <div className="flex justify-between items-center text-brand-navy border-t border-green-200 pt-2">
                <span className="text-xs font-semibold">Allocated Settlement Due Paid</span>
                <span className="font-serif text-lg font-bold">₹ {selectedReceipt.amountPaid.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="space-y-3 text-xs border-b border-gray-250 pb-4">
              <div className="flex justify-between">
                <span className="text-gray-400">Transaction Reference</span>
                <span className="font-mono text-brand-navy select-all">TXN-{selectedReceipt.referenceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Allocated Member Name</span>
                <span className="font-semibold">{selectedReceipt.userName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Payment Channel</span>
                <span className="uppercase font-mono font-semibold">{selectedReceipt.paymentMethod || 'UPI'} Gateway</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Total Booking Tariff due</span>
                <span>₹ {selectedReceipt.totalAmount.toLocaleString('en-IN')}</span>
              </div>
              {selectedReceipt.guestDetails && (
                <div className="p-2.5 bg-gray-100 rounded text-[11px] text-gray-650">
                  Stay flagged for Guest: <strong>{selectedReceipt.guestDetails.guestName}</strong>
                </div>
              )}
            </div>

            {/* Direct PDF statement trigger */}
            <div className="flex gap-4">
              <button 
                onClick={() => {
                  alert("Digital receipt processed securely and dispatched. Check local files for REC-" + selectedReceipt.referenceNumber + ".pdf");
                  setSelectedReceipt(null);
                }}
                className="flex-1 py-2.5 bg-brand-navy text-brand-gold border border-brand-gold/30 rounded text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-1.5"
                id="btn-rcp-download"
              >
                <Download className="h-4 w-4" /> Export Payment Receipt PDF
              </button>
              <button 
                onClick={() => setSelectedReceipt(null)}
                className="py-2.5 px-4 bg-gray-50 border border-gray-200 text-gray-700 text-xs rounded font-semibold hover:bg-gray-100 uppercase"
              >
                Dismiss Receipt
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Reschedule Booking dialog popup */}
      {isRescheduleOpen && focusBooking && (
        <div className="fixed inset-0 bg-brand-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white max-w-md w-full rounded-xl overflow-hidden shadow-2xl border border-brand-gold/40 p-6 space-y-6">
            <h3 className="font-serif text-xl font-bold text-brand-navy flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-brand-gold" /> Reschedule Stay Bounds
            </h3>
            
            <p className="text-xs text-gray-500">
              Modifying arrival bounds on Reservation <strong>{focusBooking.referenceNumber}</strong>. We will recalculate the nightly tariff differences or credit adjustments dynamically.
            </p>

            {rescheduleErr && (
              <div className="p-3 bg-red-50 text-red-700 text-xs rounded border border-red-200">
                ⚠️ {rescheduleErr}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">New Check-In Date</label>
                <input 
                  type="date"
                  required
                  min="2026-06-04"
                  value={rescheduleIn}
                  onChange={e => setRescheduleIn(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-gray-50 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold"
                  id="re-check-in"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">New Check-Out Date</label>
                <input 
                  type="date"
                  required
                  min={rescheduleIn || "2026-06-04"}
                  value={rescheduleOut}
                  onChange={e => setRescheduleOut(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-gray-50 border border-gray-300 rounded focus:ring-1 focus:ring-brand-gold"
                  id="re-check-out"
                />
              </div>

              {/* Dynamic Recalculation preview if dates defined */}
              {rescheduleIn && rescheduleOut && (() => {
                const roomObj = rooms.find(r => r.id === focusBooking.roomTypeId)!;
                const inD = new Date(rescheduleIn);
                const outD = new Date(rescheduleOut);
                const originalNights = Math.ceil((new Date(focusBooking.checkOut).getTime() - new Date(focusBooking.checkIn).getTime()) / (1000 * 3600 * 24));
                const newNights = Math.ceil((outD.getTime() - inD.getTime()) / (1000 * 3600 * 24));

                if (newNights <= 0) return null;

                const baseTariffDiff = roomObj.tariff * (newNights - originalNights);
                const extraPersonDiff = focusBooking.extraPersons * config.extraPersonCharge * (newNights - originalNights);
                const subTotalDiff = baseTariffDiff + extraPersonDiff;
                const taxesDiff = subTotalDiff * config.taxRate;
                const finalDiff = subTotalDiff + taxesDiff;

                return (
                  <div className="bg-brand-gold-light/60 p-3 rounded-lg border border-brand-gold/25 spacing-y-1 text-xs">
                    <span className="block text-[10px] tracking-wider text-brand-gold uppercase font-mono font-bold mb-1">Covenant Tariff Recalculation:</span>
                    <div className="flex justify-between">
                      <span>Original Nights Count:</span>
                      <span className="font-semibold">{originalNights} Night{originalNights > 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Proposed Nights Count:</span>
                      <span className="font-semibold">{newNights} Night{newNights > 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-brand-gold/15 text-brand-navy font-bold">
                      <span>Tariff Adjustment due:</span>
                      <span>{finalDiff >= 0 ? `+ ₹ ${finalDiff.toLocaleString('en-IN')}` : `- ₹ ${Math.abs(finalDiff).toLocaleString('en-IN')} (Refund)`}</span>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
              <button 
                onClick={() => { setIsRescheduleOpen(false); setFocusBooking(null); }}
                className="py-2 px-4 bg-gray-50 border border-gray-200 text-gray-700 text-xs font-semibold rounded uppercase"
              >
                Dismiss
              </button>
              <button 
                onClick={triggerRescheduleDateUpdate}
                className="py-2 px-4 bg-brand-navy border border-brand-gold text-brand-gold text-xs font-bold rounded uppercase"
                id="btn-re-submit"
              >
                Lock Date Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancellation confirmation safeguard popup */}
      {isCancelConfirmOpen && focusBooking && (
        <div className="fixed inset-0 bg-brand-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white max-w-md w-full rounded-xl overflow-hidden shadow-2xl border border-red-200 p-6 space-y-6">
            <h3 className="font-serif text-xl font-bold text-red-700 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" /> Cancel Reservation Safeguard
            </h3>

            <p className="text-xs text-gray-500 leading-relaxed">
              Are you certain you wish to terminate the reservation carriage <strong>{focusBooking.referenceNumber}</strong>?
            </p>

            {/* Calculations preview */}
            {(() => {
              const checkInDate = new Date(focusBooking.checkIn);
              const anchorDate = new Date('2026-06-04');
              const hoursDiff = (checkInDate.getTime() - anchorDate.getTime()) / (1000 * 3600);
              const isLate = hoursDiff < 72;
              const charge = isLate ? 1000 : 0;
              const refund = Math.max(0, focusBooking.amountPaid - charge);

              return (
                <div className="bg-red-50 p-4 rounded-lg border border-red-200 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span>Total Deposit Settled:</span>
                    <span className="font-semibold text-brand-navy">₹ {focusBooking.amountPaid.toLocaleString('en-IN')}</span>
                  </div>
                  {isLate ? (
                    <div className="flex justify-between text-amber-800">
                      <span>Overhead charge (Late cancel &lt; 72H):</span>
                      <span className="font-bold">₹ 1,000</span>
                    </div>
                  ) : (
                    <div className="flex justify-between text-green-700">
                      <span>Surcharge overhead (Cancelled &gt; 72H):</span>
                      <span>₹ 0 (Full Refund)</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-red-200 pt-2 font-bold text-brand-navy">
                    <span>Refund credit dispatched:</span>
                    <span>₹ {refund.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              );
            })()}

            <div className="flex gap-3 justify-end">
              <button 
                onClick={() => { setIsCancelConfirmOpen(false); setFocusBooking(null); }}
                className="py-2 px-4 bg-gray-50 border border-gray-200 text-gray-700 text-xs font-semibold rounded uppercase"
              >
                Dismiss
              </button>
              <button 
                onClick={executeBookingCancellation}
                className="py-2 px-4 bg-red-650 hover:bg-red-700 text-white text-xs font-bold rounded uppercase border border-red-400"
                id="btn-cancel-submit"
              >
                Terminate Reservation
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
