import React, { useState } from 'react';
import { Calendar, Users, Shield, Landmark, Sparkles, CheckCircle, Info, ChevronRight, Eye } from 'lucide-react';
import { RoomTypeInfo, BookingConfig } from '../types';

interface HomepageProps {
  rooms: RoomTypeInfo[];
  config: BookingConfig;
  onOpenAuth: (role: 'member' | 'rcp' | 'admin') => void;
  onSearchQuery: (checkIn: string, checkOut: string) => void;
}

export default function Homepage({
  rooms,
  config,
  onOpenAuth,
  onSearchQuery
}: HomepageProps) {
  // Check Availability widget state
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guestsCount, setGuestsCount] = useState('2');
  const [searchFeedback, setSearchFeedback] = useState<string | null>(null);
  
  // Selected premium room details state for modal
  const [activeRoomDetail, setActiveRoomDetail] = useState<RoomTypeInfo | null>(null);

  const handleDateSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkIn || !checkOut) {
      setSearchFeedback('Please select both Check-In and Check-Out dates.');
      return;
    }
    
    // Perform simple validation against config
    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);
    const today = new Date('2026-06-04'); // Current date anchor
    
    // 60 days advance limit check
    const diffTimeToday = Math.abs(inDate.getTime() - today.getTime());
    const diffDaysToday = Math.ceil(diffTimeToday / (1000 * 60 * 60 * 24));
    
    if (diffDaysToday > config.advanceBookingDays && inDate > today) {
      setSearchFeedback(`Advance booking period is limited to ${config.advanceBookingDays} days. Please choose a closer date.`);
      return;
    }

    // 30 days max stay limit check
    const diffTimeStay = outDate.getTime() - inDate.getTime();
    const diffDaysStay = Math.ceil(diffTimeStay / (1000 * 60 * 60 * 24));

    if (diffDaysStay <= 0) {
      setSearchFeedback('Check-Out date must be after Check-In date.');
      return;
    }
    if (diffDaysStay > config.maxStayDays) {
      setSearchFeedback(`Covenants restrict reservation durations to a maximum of ${config.maxStayDays} consecutive nights.`);
      return;
    }

    setSearchFeedback(null);
    onSearchQuery(checkIn, checkOut);
  };

  return (
    <div className="space-y-16 py-8" id="homepage-root">
      
      {/* Hero Section */}
      <section className="relative bg-brand-navy rounded-2xl overflow-hidden shadow-xl border border-brand-gold/30">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/80 to-transparent z-10" />
        
        {/* Background Image showcasing historical architecture */}
        <img 
          src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=1600" 
          alt="Taj Palace Heritage Facade" 
          className="absolute inset-0 w-full h-full object-cover opacity-35"
          referrerPolicy="no-referrer"
        />

        <div className="relative z-20 max-w-4xl px-8 py-20 sm:py-28 sm:px-12 flex flex-col justify-center space-y-6">
          <div className="flex items-center space-x-2">
            <span className="w-12 h-[1px] bg-brand-gold" />
            <span className="text-brand-gold text-xs font-mono tracking-[0.3em] uppercase">
              Exclusive Sanctuary
            </span>
          </div>
          
          <h1 className="font-serif text-4xl sm:text-6xl text-brand-cream leading-tight font-heading">
            Exclusive Room Reservations <br />
            <span className="text-brand-gold italic">for Elite Society & Members</span>
          </h1>
          
          <p className="text-gray-300 text-sm sm:text-base max-w-2xl font-light leading-relaxed font-body">
            Welcome to the digital gateway of The Grand Heritage Club. Nestled within pre-independence grounds, our exquisite suite of cottages and rooms offers standard comforts, vintage aesthetics, and modern digital administration. Secure your stay under global reciprocal covenants.
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <button
              onClick={() => onOpenAuth('member')}
              className="px-6 py-3 bg-brand-gold hover:bg-brand-gold/90 text-brand-navy text-xs font-semibold uppercase tracking-widest rounded transition-all shadow-md hover:scale-[1.01]"
              id="hero-cta-member"
            >
              Member Reservation Desk
            </button>
            <button
              onClick={() => onOpenAuth('rcp')}
              className="px-6 py-3 bg-transparent border border-brand-gold text-brand-gold hover:bg-brand-gold/10 text-xs font-semibold uppercase tracking-widest rounded transition-all"
              id="hero-cta-rcp"
            >
              Reciprocal Club Registration
            </button>
          </div>
        </div>
      </section>

      {/* Online Date Search Widget */}
      <section className="bg-white rounded-xl p-8 shadow-lg border border-gray-100 max-w-5xl mx-auto -mt-12 relative z-30">
        <div className="border-b border-gray-100 pb-4 mb-6">
          <h3 className="font-serif text-xl text-brand-navy font-heading flex items-center gap-2">
            🔑 Check Real-Time Covenant Availability
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Specify check-in and out bounds to analyze real-time vacant cottages and suite allocations.
          </p>
        </div>

        <form onSubmit={handleDateSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-brand-gold">
              Check-In Date
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3.5 h-4 w-4 text-brand-gold" />
              <input 
                type="date"
                required
                min="2026-06-04"
                max="2026-08-04" // 60 days
                value={checkIn}
                onChange={e => setCheckIn(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 text-sm focus:bg-white focus:ring-1 focus:ring-brand-gold outline-none"
                id="search-check-in"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-brand-gold">
              Check-Out Date
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3.5 h-4 w-4 text-brand-gold" />
              <input 
                type="date"
                required
                min={checkIn || "2026-06-04"}
                value={checkOut}
                onChange={e => setCheckOut(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 text-sm focus:bg-white focus:ring-1 focus:ring-brand-gold outline-none"
                id="search-check-out"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-brand-gold">
              Expected Occupants
            </label>
            <div className="relative">
              <Users className="absolute left-3 top-3.5 h-4 w-4 text-brand-gold" />
              <select
                value={guestsCount}
                onChange={e => setGuestsCount(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 text-sm focus:bg-white focus:ring-1 focus:ring-brand-gold outline-none border-b-2"
                id="search-guests"
              >
                <option value="1">1 Person</option>
                <option value="2">2 Persons</option>
                <option value="3">3 Persons (Requires Extra Bed)</option>
                <option value="4">4 Persons (Executive / Suites Only)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-brand-navy hover:bg-brand-navy/95 text-white text-xs uppercase font-semibold tracking-widest transition-all rounded shadow border border-brand-gold py-3"
            id="btn-search-availability"
          >
            Check Availability
          </button>
        </form>

        {searchFeedback && (
          <div className="mt-4 p-3 bg-brand-gold-light/60 border border-brand-gold/35 rounded-lg text-xs text-brand-navy font-medium flex items-start gap-2 animate-pulse">
            <Info className="h-4 w-4 text-brand-gold shrink-0 mt-0.5" />
            <span>{searchFeedback}</span>
          </div>
        )}
      </section>

      {/* Room Showcase Grid */}
      <section className="space-y-8" id="rooms-showcase">
        <div className="text-center space-y-2">
          <span className="text-brand-gold font-mono text-xs tracking-[0.2em] uppercase block">
            Luxurious Sovereign Accommodations
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-brand-navy font-heading">
            Cots, Suites, & Detached Cottages
          </h2>
          <div className="w-16 h-[2px] bg-brand-gold mx-auto mt-4" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {rooms.map(room => (
            <div 
              key={room.id}
              className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl border border-gray-150 transition-all flex flex-col justify-between"
              id={`room-card-${room.id}`}
            >
              {/* Card visual showcase holding image and price overlay */}
              <div className="relative h-64 overflow-hidden group">
                <img 
                  src={room.image} 
                  alt={room.name} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                
                {/* Gold top right border tag */}
                <div className="absolute top-4 left-4 bg-brand-navy/90 backdrop-blur-md px-3.5 py-1.5 border border-brand-gold/40 text-white rounded shadow-sm flex items-center space-x-1.5">
                  <span className="text-[10px] text-gray-300 font-mono tracking-widest uppercase">Inventory:</span>
                  <span className="text-xs font-bold text-brand-gold">{room.maxRooms} Row{room.maxRooms > 1 ? 's' : ''}</span>
                </div>

                {/* Price tag */}
                <div className="absolute bottom-4 right-4 bg-[#FCFAF5] px-4 py-2 border-l-4 border-brand-gold text-brand-navy shadow-lg rounded">
                  <span className="block text-[9px] uppercase tracking-wider text-gray-500 font-mono">Nightly Tariff</span>
                  <span className="font-serif text-xl font-bold text-brand-navy">₹ {room.tariff.toLocaleString('en-IN')}</span>
                  <span className="block text-[8px] text-gray-400 -mt-1">+ 18% Tax (SGST/CGST)</span>
                </div>
              </div>

              {/* Card textual description and amenities */}
              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-xl text-brand-navy font-bold tracking-wide">
                    {room.name}
                  </h3>
                  
                  <div className="flex items-center space-x-1 text-xs text-gray-500 mt-1 uppercase font-mono tracking-widest">
                    <span>Occupancy Limit:</span>
                    <span className="text-brand-navy font-semibold">{room.occupancy}</span>
                  </div>

                  <p className="text-gray-600 text-xs mt-3 leading-relaxed">
                    {room.description}
                  </p>
                </div>

                {/* Preview Amenities */}
                <div className="space-y-3 pt-3 border-t border-gray-100">
                  <div className="flex flex-wrap gap-1.5">
                    {room.amenities.slice(0, 4).map((amenity, idx) => (
                      <span 
                        key={idx}
                        className="text-[10px] bg-brand-gold-light text-brand-navy px-2 py-1 rounded border border-brand-gold/15 font-sans"
                      >
                        ✓ {amenity}
                      </span>
                    ))}
                    {room.amenities.length > 4 && (
                      <span className="text-[10px] text-gray-400 italic px-2 py-1">+{room.amenities.length - 4} items</span>
                    )}
                  </div>

                  <div className="flex space-x-2 pt-2">
                    <button
                      onClick={() => setActiveRoomDetail(room)}
                      className="flex-1 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-brand-navy text-[11px] font-semibold uppercase tracking-wider rounded transition-all flex items-center justify-center gap-1"
                      id={`btn-view-${room.id}`}
                    >
                      <Eye className="h-3.5 w-3.5" /> Full Prospectus
                    </button>
                    <button
                      onClick={() => onOpenAuth('member')}
                      className="flex-1 py-2 bg-brand-navy hover:bg-brand-navy/95 border border-brand-gold/40 text-brand-gold text-[11px] font-semibold uppercase tracking-wider rounded transition-all flex items-center justify-center gap-1 shadow-sm"
                      id={`btn-book-${room.id}`}
                    >
                      Book Carriage
                    </button>
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Stay Policy Mandates & Guidelines */}
      <section className="bg-brand-cream border border-brand-gold/25 p-8 rounded-xl space-y-6 shadow-sm" id="covenant-policies">
        <div className="flex items-center gap-3 border-b border-brand-gold/20 pb-4">
          <Shield className="h-7 w-7 text-brand-gold" />
          <div>
            <h3 className="font-serif text-2xl text-brand-navy font-heading">
              Covenant Stay Policies & Covenants
            </h3>
            <p className="text-xs text-gray-500 font-mono tracking-widest uppercase">
              Grand Heritage Clubs Association Charter Rules
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2 p-4 bg-white/70 rounded-lg border border-gray-100">
            <h4 className="font-serif text-base text-brand-navy font-medium">1. Stay Limitation Policy</h4>
            <p className="text-gray-600 text-xs leading-relaxed">
              To guarantee equitable allocation, reservations are limited to a maximum of **{config.maxStayDays} consecutive nights**. Stays extending beyond require special secretarial dispensation.
            </p>
          </div>

          <div className="space-y-2 p-4 bg-white/70 rounded-lg border border-gray-100">
            <h4 className="font-serif text-base text-brand-navy font-medium">2. Advance Reservation Period</h4>
            <p className="text-gray-600 text-xs leading-relaxed">
              Reservations may only code-open up to **{config.advanceBookingDays} days in advance** of check-in, ensuring fair real-time planning for reciprocal club tours and home members.
            </p>
          </div>

          <div className="space-y-2 p-4 bg-white/70 rounded-lg border border-gray-100">
            <h4 className="font-serif text-base text-brand-navy font-medium">3. Rescheduling Covenants</h4>
            <p className="text-gray-600 text-xs leading-relaxed">
              Date modifications can be dynamically verified up to **48 hours prior** to physical check-in without penalty. Subject to standard real-time availability calculations.
            </p>
          </div>

          <div className="space-y-2 p-4 bg-white/70 rounded-lg border border-gray-100">
            <h4 className="font-serif text-base text-brand-navy font-medium">4. Dynamic Refund Rules</h4>
            <p className="text-gray-600 text-xs leading-relaxed">
              Cancellations logged within **72 hours** of stay incur zero penalties. Later cancellations are docked a fixed hospitality overhead surcharge of ₹1,000, with remaining sums refunded.
            </p>
          </div>
        </div>
      </section>

      {/* Deluxe Prospectus Room details Modal Dialog */}
      {activeRoomDetail && (
        <div className="fixed inset-0 bg-brand-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white max-w-2xl w-full rounded-xl overflow-hidden shadow-2xl border border-brand-gold/40 relative">
            <button 
              onClick={() => setActiveRoomDetail(null)}
              className="absolute right-4 top-4 text-gray-500 hover:text-black bg-white/85 p-1 rounded-full shadow-md z-10"
            >
              ✕
            </button> They can close that.
            <img 
              src={activeRoomDetail.image} 
              alt={activeRoomDetail.name} 
              className="w-full h-64 object-cover border-b border-brand-gold/25"
            />
            <div className="p-8 space-y-6">
              <div>
                <span className="text-brand-gold text-[10px] tracking-widest uppercase font-mono">Accommodation Details</span>
                <h3 className="font-serif text-2xl text-brand-navy font-bold mt-1">{activeRoomDetail.name}</h3>
                <p className="text-gray-600 text-xs leading-relaxed mt-2">{activeRoomDetail.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 rounded border border-gray-200">
                  <span className="block text-[9px] text-gray-400 uppercase font-mono">Nightly Tariff Rate</span>
                  <span className="font-serif text-lg font-bold text-brand-navy">₹ {activeRoomDetail.tariff.toLocaleString('en-IN')}</span>
                  <span className="block text-[9px] text-brand-gold">Excludes 18% GCST/CCST</span>
                </div>
                <div className="p-3 bg-gray-50 rounded border border-gray-200">
                  <span className="block text-[9px] text-gray-400 uppercase font-mono">Maximum Bed Count</span>
                  <span className="font-serif text-sm font-semibold text-brand-navy">{activeRoomDetail.occupancy}</span>
                  <span className="block text-[9px] text-brand-gold">Extra Bedding charge ₹1,200/N</span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs uppercase font-semibold font-sans tracking-wider text-gray-700">Included Room Inclusions</h4>
                <div className="grid grid-cols-2 gap-2">
                  {activeRoomDetail.amenities.map((item, idx) => (
                    <div key={idx} className="text-xs text-gray-600 flex items-center space-x-1">
                      <span className="text-brand-gold font-bold">✓</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 pt-4 border-t border-gray-150">
                <button 
                  onClick={() => setActiveRoomDetail(null)}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-700 text-xs uppercase tracking-wider rounded font-semibold hover:bg-gray-50"
                >
                  Dismiss Overview
                </button>
                <button 
                  onClick={() => { setActiveRoomDetail(null); onOpenAuth('member'); }}
                  className="flex-1 py-2.5 bg-brand-navy text-brand-gold border border-brand-gold/40 text-xs uppercase tracking-wider rounded font-semibold hover:bg-brand-navy/95"
                >
                  Confirm and Reserve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
