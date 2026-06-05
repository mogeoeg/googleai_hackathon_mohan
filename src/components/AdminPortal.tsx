import React, { useState } from 'react';
import { 
  Building2, Users, Receipt, CreditCard, ShieldAlert, CheckCircle, 
  Trash2, Edit3, Save, Calendar, Settings, FileText, BarChart3, 
  TrendingUp, Activity, RefreshCw, Layers, Sparkles, Filter, Check, Play, Database,
  Plus, Download, Upload, Search, Eye, X
} from 'lucide-react';
import { Booking, RoomTypeInfo, BookingConfig, TallySyncLog, BookingStatus, RoomTypeId, PaymentStatus } from '../types';
import { getAvailabilityTimeline } from '../mockData';

interface AdminPortalProps {
  bookings: Booking[];
  rooms: RoomTypeInfo[];
  config: BookingConfig;
  tallyLogs: TallySyncLog[];
  onUpdateRooms: (rooms: RoomTypeInfo[]) => void;
  onUpdateConfig: (config: BookingConfig) => void;
  onUpdateBookingStatus: (id: string, status: BookingStatus, paymentStatus?: PaymentStatus) => void;
  onForceTallySync: () => void;
  onClearDatabase: () => void;
}

export default function AdminPortal({
  bookings,
  rooms,
  config,
  tallyLogs,
  onUpdateRooms,
  onUpdateConfig,
  onUpdateBookingStatus,
  onForceTallySync,
  onClearDatabase
}: AdminPortalProps) {
  
  const [activeSubTab, setActiveSubTab] = useState<'kpis' | 'inventory' | 'calendar' | 'bookings' | 'billing' | 'reports_tally'>('inventory');

  // Booking Condition Local States
  const [maxStay, setMaxStay] = useState(config.maxStayDays);
  const [advBooking, setAdvBooking] = useState(config.advanceBookingDays);
  const [advPaymentPct, setAdvPaymentPct] = useState(config.advancePaymentPercentage);
  const [extraBgCharge, setExtraBgCharge] = useState(config.extraPersonCharge);
  const [taxRatePct, setTaxRatePct] = useState(config.taxRate * 100);

  // Expanded Room CRUD States
  const [editingRoomId, setEditingRoomId] = useState<RoomTypeId | null>(null);
  const [editRoomName, setEditRoomName] = useState('');
  const [editRoomOccupancy, setEditRoomOccupancy] = useState('');
  const [editRoomStatus, setEditRoomStatus] = useState<'active' | 'inactive' | 'blocked'>('active');
  const [editRoomAmenities, setEditRoomAmenities] = useState('');
  const [editRoomImage, setEditRoomImage] = useState('');
  const [editTariff, setEditTariff] = useState(0);
  const [editInventory, setEditInventory] = useState(0);
  const [editDesc, setEditDesc] = useState('');

  // Searching, Filtering and detailed inspection states
  const [roomSearchQuery, setRoomSearchQuery] = useState('');
  const [roomStatusFilter, setRoomStatusFilter] = useState<'all' | 'active' | 'inactive' | 'blocked'>('all');
  const [roomTariffFilter, setRoomTariffFilter] = useState<'all' | 'standard' | 'premium'>('all');
  const [selectedRoomForView, setSelectedRoomForView] = useState<RoomTypeInfo | null>(null);

  // Create Room state parameters
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newRoomId, setNewRoomId] = useState('');
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomDescription, setNewRoomDescription] = useState('');
  const [newRoomOccupancy, setNewRoomOccupancy] = useState('2 Adults, 1 Child');
  const [newRoomTariff, setNewRoomTariff] = useState(4000);
  const [newRoomMaxRooms, setNewRoomMaxRooms] = useState(3);
  const [newRoomStatus, setNewRoomStatus] = useState<'active' | 'inactive' | 'blocked'>('active');
  const [newRoomAmenities, setNewRoomAmenities] = useState('Wi-Fi, AC, Courtyard View, Coffee Maker');
  const [newRoomImage, setNewRoomImage] = useState('https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&q=80&w=800');

  // CSV/JSON Raw Dataset Import Drawer states
  const [showImportDrawer, setShowImportDrawer] = useState(false);
  const [importText, setImportText] = useState('');

  // Tally Simulation state
  const [isSyncing, setIsSyncing] = useState(false);

  // Active Month select for availability calendar (5 = June 2026, standard anchor)
  const [calendarMonth, setCalendarMonth] = useState(5); // 0-based
  const [calendarYear] = useState(2026);

  // 1. Core KPIs calculations based on state bookings
  const totalOwnedRooms = rooms.reduce((sum, r) => sum + r.maxRooms, 0);
  const activeReservations = bookings.filter(b => b.status === 'approved');
  const occupiedBookings = bookings.filter(b => b.status === 'occupied');
  
  // Dynamic KPIs
  const currentOccupiedCount = occupiedBookings.length;
  const currentReservedCount = activeReservations.length;
  const availableRoomsCount = totalOwnedRooms - (currentOccupiedCount + currentReservedCount);
  
  const totalRevenueSum = bookings
    .filter(b => b.status !== 'cancelled')
    .reduce((sum, b) => sum + b.amountPaid, 0);

  const cancellationsCount = bookings.filter(b => b.status === 'cancelled').length;
  const cancellationChargesCollected = bookings
    .filter(b => b.status === 'cancelled' && b.cancellationHistory)
    .reduce((sum, b) => sum + (b.cancellationHistory?.cancellationCharge || 0), 0);

  // 2. Fetch Availability Timeline calendar arrays
  const availabilityTimeline = getAvailabilityTimeline(bookings, rooms, calendarYear, calendarMonth);

  // Handle saving configurations 
  const handleSaveConfigs = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig({
      maxStayDays: maxStay,
      advanceBookingDays: advBooking,
      advancePaymentPercentage: advPaymentPct,
      extraPersonCharge: extraBgCharge,
      taxRate: taxRatePct / 100
    });
    alert("Administrative stay policy configurations locked and deployed! Members will book under updated payment rules.");
  };

  // Handle editing room properties
  const handleEditRoomSubmit = (id: RoomTypeId) => {
    const updated = rooms.map(r => {
      if (r.id === id) {
        return {
          ...r,
          name: editRoomName.trim() || r.name,
          occupancy: editRoomOccupancy.trim() || r.occupancy,
          tariff: Number(editTariff),
          maxRooms: Number(editInventory),
          description: editDesc.trim() || r.description,
          status: editRoomStatus,
          amenities: editRoomAmenities.split(',').map(a => a.trim()).filter(Boolean),
          image: editRoomImage.trim() || r.image
        };
      }
      return r;
    });
    onUpdateRooms(updated);
    setEditingRoomId(null);
    alert("✔ Suite category properties updated successfully on register.");
  };

  const handleDeleteRoom = (id: string) => {
    if (confirm(`Are you absolutely sure you want to retire and delete "${id}" suite category from the estate register?`)) {
      const updated = rooms.filter(r => r.id !== id);
      onUpdateRooms(updated);
      alert("✔ Room classification deleted successfully from database variables.");
    }
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomId || !newRoomName) {
      alert("Please provide unique category identifier key and proper name description.");
      return;
    }
    
    // Check if ID already exists
    if (rooms.some(r => r.id.toLowerCase() === newRoomId.toLowerCase().trim())) {
      alert(`Suite Category ID "${newRoomId}" already exists. Please choose a distinct unique key.`);
      return;
    }
    
    const newRoom: RoomTypeInfo = {
      id: newRoomId.trim().toLowerCase().replace(/\s+/g, '_'),
      name: newRoomName.trim(),
      description: newRoomDescription.trim(),
      occupancy: newRoomOccupancy,
      amenities: newRoomAmenities.split(',').map(a => a.trim()).filter(Boolean),
      tariff: Number(newRoomTariff),
      maxRooms: Number(newRoomMaxRooms),
      availableRooms: Number(newRoomMaxRooms),
      taxRate: 0.18,
      image: newRoomImage.trim(),
      status: newRoomStatus
    };
    
    const updated = [...rooms, newRoom];
    onUpdateRooms(updated);
    
    // Reset form states
    setNewRoomId('');
    setNewRoomName('');
    setNewRoomDescription('');
    setNewRoomOccupancy('2 Adults, 1 Child');
    setNewRoomTariff(4000);
    setNewRoomMaxRooms(3);
    setNewRoomStatus('active');
    setNewRoomAmenities('Wi-Fi, AC, Courtyard View, Coffee Maker');
    setShowCreateForm(false);
    alert("✔ New colonial suite category successfully commissioned on the estate!");
  };

  const handleExportRoomsJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(rooms, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "heritage_club_suites_catalogue.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    alert("✔ Suites catalogue exported as JSON matching the schemas structure.");
  };

  const handleExportRoomsCSV = () => {
    const headers = ["ID", "Name", "Occupancy", "Tariff", "MaxInventory", "Status", "Amenities"];
    const rows = rooms.map(r => [
      r.id,
      `"${r.name.replace(/"/g, '""')}"`,
      `"${r.occupancy.replace(/"/g, '""')}"`,
      r.tariff,
      r.maxRooms,
      r.status,
      `"${r.amenities.join(', ').replace(/"/g, '""')}"`
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
      
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", encodeURI(csvContent));
    downloadAnchor.setAttribute("download", "heritage_club_suites_catalogue.csv");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    alert("✔ Suites spreadsheet exported as legacy CSV file format successfully!");
  };

  const handleImportRoomsJSON = () => {
    if (!importText.trim()) {
      alert("Please paste a valid JSON string first.");
      return;
    }
    try {
      const parsed = JSON.parse(importText);
      const roomsToImport: RoomTypeInfo[] = Array.isArray(parsed) ? parsed : [parsed];
      
      const validated: RoomTypeInfo[] = [];
      roomsToImport.forEach((item, index) => {
        if (!item.id || !item.name || !item.tariff) {
          throw new Error(`Record at rank ${index + 1} is missing critical fields (id, name, tariff).`);
        }
        validated.push({
          id: String(item.id),
          name: String(item.name),
          description: String(item.description || ''),
          occupancy: String(item.occupancy || '2 Adults'),
          amenities: Array.isArray(item.amenities) ? item.amenities : String(item.amenities || '').split(',').map(s => s.trim()),
          tariff: Number(item.tariff || 3000),
          maxRooms: Number(item.maxRooms || 3),
          availableRooms: Number(item.availableRooms || 3),
          taxRate: Number(item.taxRate || 0.18),
          image: String(item.image || 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&q=80&w=800'),
          status: (item.status === 'inactive' || item.status === 'blocked') ? item.status : 'active'
        });
      });
      
      const updatedRooms = [...rooms];
      validated.forEach(v => {
        const existingIdx = updatedRooms.findIndex(r => r.id === v.id);
        if (existingIdx >= 0) {
          updatedRooms[existingIdx] = v;
        } else {
          updatedRooms.push(v);
        }
      });
      
      onUpdateRooms(updatedRooms);
      setImportText('');
      setShowImportDrawer(false);
      alert(`✔ Checked and successfully imported ${validated.length} heritage suites!`);
    } catch (err: any) {
      alert(`✖ Import parsing error: ${err.message}`);
    }
  };

  // Handle manual Tally Sync dispatch
  const handleTallyTrigger = () => {
    setIsSyncing(true);
    setTimeout(() => {
      onForceTallySync();
      setIsSyncing(false);
      alert("Tally SOAP/ODBC gateway sync completed! Synced billing registers to SBI ledger and Member receivables accounts.");
    }, 1200);
  };

  // Month labels helper
  const MONTHS_LABELS = [
    'January', 'February', 'March', 'April', 'May', 'June', 
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="space-y-8 py-4" id="admin-portal-root">
      
      {/* Admin Panel Welcome Banner */}
      <div className="bg-brand-navy text-white rounded-xl p-6 border border-brand-gold/30 shadow-md flex justify-between items-center flex-wrap gap-4">
        <div>
          <span className="text-[10px] text-brand-gold uppercase tracking-[0.2em] font-mono">Administrative Control Chamber</span>
          <h2 className="font-serif text-2xl font-bold font-heading">GRAND HERITAGE REGISTRATION & BILLING OFFICE</h2>
          <p className="text-gray-300 text-xs mt-1">Configure pricing indices, manage guest approvals, monitor occupancy metrics, and synchronize ledgers with Tally ERP.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onClearDatabase}
            className="px-3 py-1.5 border border-red-500/30 bg-red-950/40 hover:bg-red-900 text-xs rounded text-red-100 font-semibold"
            id="btn-wipe-db"
            title="Reset storage variables to default seeded mock state"
          >
            Reset Database variables
          </button>
        </div>
      </div>

      {/* Admin Portal Tab Navigations */}
      <div className="flex flex-wrap border-b border-gray-200 bg-white p-2 rounded-lg border shadow-sm">
        <button
          onClick={() => setActiveSubTab('kpis')}
          className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded transition-all flex items-center gap-1.5 ${
            activeSubTab === 'kpis' ? 'bg-brand-navy text-white' : 'text-gray-600 hover:text-black'
          }`}
          id="btn-admin-tab-kpi"
        >
          <Building2 className="h-4 w-4" /> Overview & Charts
        </button>
        <button
          onClick={() => setActiveSubTab('calendar')}
          className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded transition-all flex items-center gap-1.5 ${
            activeSubTab === 'calendar' ? 'bg-brand-navy text-white' : 'text-gray-600 hover:text-black'
          }`}
          id="btn-admin-tab-cal"
        >
          <Calendar className="h-4 w-4" /> Availability Calendar
        </button>
        <button
          onClick={() => setActiveSubTab('bookings')}
          className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded transition-all flex items-center gap-1.5 ${
            activeSubTab === 'bookings' ? 'bg-brand-navy text-white' : 'text-gray-600 hover:text-black'
          }`}
          id="btn-admin-tab-book"
        >
          <Users className="h-4 w-4" /> Approvals Desk
        </button>
        <button
          onClick={() => setActiveSubTab('inventory')}
          className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded transition-all flex items-center gap-1.5 ${
            activeSubTab === 'inventory' ? 'bg-brand-navy text-white' : 'text-gray-600 hover:text-black'
          }`}
          id="btn-admin-tab-inv"
        >
          <Settings className="h-4 w-4" /> Suite Management / Conditions
        </button>
        <button
          onClick={() => setActiveSubTab('billing')}
          className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded transition-all flex items-center gap-1.5 ${
            activeSubTab === 'billing' ? 'bg-brand-navy text-white' : 'text-gray-600 hover:text-black'
          }`}
          id="btn-admin-tab-bill"
        >
          <Receipt className="h-4 w-4" /> Billing Register
        </button>
        <button
          onClick={() => setActiveSubTab('reports_tally')}
          className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded transition-all flex items-center gap-1.5 ${
            activeSubTab === 'reports_tally' ? 'bg-brand-navy text-white' : 'text-gray-600 hover:text-black'
          }`}
          id="btn-admin-tab-report"
        >
          <BarChart3 className="h-4 w-4" /> Tally & Custom Reports
        </button>
      </div>

      {/* Tab 1: Overview & Charts */}
      {activeSubTab === 'kpis' && (
        <div className="space-y-8" id="overview-tab-content">
          
          {/* KPI Widget Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <div className="bg-white p-4 rounded-xl border border-gray-150 shadow-sm">
              <span className="block text-[10px] text-gray-400 font-mono uppercase">Total Inventory</span>
              <span className="font-serif text-2xl font-bold text-brand-navy">{totalOwnedRooms} Suite{totalOwnedRooms > 1 ? 's' : ''}</span>
              <span className="block text-[9px] text-gray-500 mt-1">4 core room tiers</span>
            </div>
            
            <div className="bg-white p-4 rounded-xl border border-gray-150 shadow-sm border-l-4 border-green-500">
              <span className="block text-[10px] text-gray-400 font-mono uppercase">Live Vacant Rows</span>
              <span className="font-serif text-2xl font-bold text-green-700">{availableRoomsCount} Room{availableRoomsCount > 1 ? 's' : ''}</span>
              <span className="block text-[9px] text-gray-500 mt-1">Unoccupied today</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-150 shadow-sm border-l-4 border-red-500">
              <span className="block text-[10px] text-gray-400 font-mono uppercase">Checked-In Rooms</span>
              <span className="font-serif text-2xl font-bold text-red-600">{currentOccupiedCount} Suite{currentOccupiedCount > 1 ? 's' : ''}</span>
              <span className="block text-[9px] text-gray-500 mt-1">Guests physically in</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-150 shadow-sm border-l-4 border-yellow-500">
              <span className="block text-[10px] text-gray-400 font-mono uppercase">Pending Approvals</span>
              <span className="font-serif text-2xl font-bold text-brand-gold">{currentReservedCount} Secured</span>
              <span className="block text-[9px] text-gray-500 mt-1">Holding reservation slots</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-150 shadow-sm col-span-2">
              <span className="block text-[10px] text-gray-400 font-mono uppercase">Accumulated Receipts (INR)</span>
              <span className="font-serif text-2xl font-bold text-brand-royal">₹ {totalRevenueSum.toLocaleString('en-IN')}</span>
              <span className="block text-[9px] text-green-700 flex items-center gap-1">
                ⚡ Settle margin: {config.advancePaymentPercentage}% advance required
              </span>
            </div>
          </div>

          {/* Premium Hand-Crafted High-Fidelity SVG Charts dashboard section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" id="charts-dashboard">
            
            {/* SVG Line Chart: Revenue Trend (Cumulative & Daily Ledger Receipts) */}
            <div className="bg-white rounded-xl border border-gray-150 p-6 shadow-sm space-y-4">
              <div>
                <span className="text-[9px] font-mono tracking-widest text-[#D4AF37] uppercase">Custom Financial Analytics</span>
                <h3 className="font-serif text-lg font-bold text-brand-navy flex items-center justify-between">
                  <span>Daily Revenue Ledger Receipts</span>
                  <span className="text-xs bg-brand-navy text-brand-gold px-2 py-0.5 rounded">FY 2026</span>
                </h3>
              </div>

              {/* Precise responsive SVG drawing line chart */}
              <div className="relative h-64 border-b border-l border-gray-200">
                
                {/* Background grid lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pr-2">
                  <div className="border-t border-gray-100 w-full h-[1px] pt-1 text-[9px] text-gray-400">₹ 60,000</div>
                  <div className="border-t border-gray-100 w-full h-[1px] pt-1 text-[9px] text-gray-400">₹ 40,000</div>
                  <div className="border-t border-gray-100 w-full h-[1px] pt-1 text-[9px] text-gray-400">₹ 20,000</div>
                  <div className="border-t border-gray-100 w-full h-[1px] pt-1 text-[9px] text-gray-400">₹ 0</div>
                </div>

                {/* SVG Polyline representing the revenue dates June 1st to 4th */}
                <svg className="w-full h-full absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {/* Subtle Gradient fill area */}
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.4"/>
                      <stop offset="100%" stopColor="#0F2344" stopOpacity="0"/>
                    </linearGradient>
                  </defs>
                  
                  {/* Area fill */}
                  <path 
                    d="M 5,95 L 25,65 L 50,45 L 75,25 L 95,95 Z" 
                    fill="url(#areaGrad)" 
                  />

                  {/* Line stroke */}
                  <polyline
                    fill="none"
                    stroke="#0F2344"
                    strokeWidth="2.5"
                    points="5,95 25,65 50,45 75,25"
                  />

                  {/* Data Points */}
                  <circle cx="5" cy="95" r="2.5" fill="#D4AF37" />
                  <circle cx="25" cy="65" r="2.5" fill="#D4AF37" />
                  <circle cx="50" cy="45" r="2.5" fill="#D4AF37" />
                  <circle cx="75" cy="25" r="2.5" fill="#D4AF37" />
                </svg>

                {/* Legend/Labels inside line */}
                <div className="absolute bottom-1 w-full flex justify-between px-4 text-[9px] text-gray-450 font-mono">
                  <span>JUNE 1</span>
                  <span>JUNE 2</span>
                  <span>JUNE 3</span>
                  <span>JUNE 4 (TODAY)</span>
                </div>
              </div>

              <div className="flex justify-between items-center bg-[#FCFAF5] p-3 rounded text-xs">
                <span className="text-gray-500 font-mono">📈 Revenue curve trending positive driven by Executive Suite allocation</span>
                <span className="font-bold text-brand-navy text-right">Settled: ₹ {totalRevenueSum.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* SVG Bar Chart: Occupancy Slices representation per room class */}
            <div className="bg-white rounded-xl border border-gray-150 p-6 shadow-sm space-y-4">
              <div>
                <span className="text-[9px] font-mono tracking-widest text-[#D4AF37] uppercase">Suite Slices Overview</span>
                <h3 className="font-serif text-lg font-bold text-brand-navy block">
                  Capacity Slices & Utilization Allocation
                </h3>
              </div>

              {/* Custom SVG Bar Chart */}
              <div className="relative h-64 border-b border-l border-gray-200">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pr-2">
                  <div className="border-t border-gray-105 w-full pt-1 text-[9px] text-gray-400">100% Locked</div>
                  <div className="border-t border-gray-105 w-full pt-1 text-[9px] text-gray-400">50% Allocated</div>
                  <div className="border-t border-gray-105 w-full pt-1 text-[9px] text-gray-400">0% Dead</div>
                </div>

                {/* SVG Bar nodes represent the 4 rooms tiers */}
                <svg className="w-full h-full absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {/* Cottage bar (100% reserved) */}
                  <rect x="10" y="5" width="10" height="95" fill="#0F2344" rx="1" />
                  <rect x="10" y="5" width="10" height="95" fill="#D4AF37" fillOpacity="0.25" rx="1" />

                  {/* Deluxe bar (33% reserved = 2/6) */}
                  <rect x="35" y="65" width="10" height="35" fill="#0F2344" rx="1" />

                  {/* Executive Suite (25% reserved = 1/4) */}
                  <rect x="60" y="75" width="10" height="25" fill="#D4AF37" rx="1" />

                  {/* Suite (33% reserved = 1/3) */}
                  <rect x="85" y="65" width="10" height="35" fill="#0F2344" rx="1" />
                </svg>

                {/* Labels */}
                <div className="absolute bottom-1 w-full flex justify-between px-1 text-[8px] text-gray-500 font-mono">
                  <span className="w-1/4 text-center">COTTAGE</span>
                  <span className="w-1/4 text-center">DELUXE</span>
                  <span className="w-1/4 text-center">EXEC SUITE</span>
                  <span className="w-1/4 text-center">SUITE</span>
                </div>
              </div>

              {/* Explanatory notes */}
              <div className="flex justify-between items-center bg-[#FCFAF5] p-3 rounded text-xs text-gray-500 font-mono">
                <span>Color codes: Navy (Members), Gold Accent (RCP Guests)</span>
                <span className="font-bold text-brand-navy">Total active allocations: {currentOccupiedCount + currentReservedCount}</span>
              </div>
            </div>

          </div>

          {/* Audit Logs for Cancellation & Date Reschedules */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Cancellations overhead log */}
            <div className="bg-white rounded-xl border border-gray-150 p-6 shadow-sm">
              <h3 className="font-serif text-base font-bold text-brand-navy mb-4 border-b border-gray-100 pb-2 flex justify-between">
                <span>Cancellation Overhead logs</span>
                <span className="text-xs text-brand-gold font-mono uppercase">Overheads: ₹ {cancellationChargesCollected}</span>
              </h3>

              <div className="space-y-3">
                {bookings.filter(b => b.status === 'cancelled').length === 0 ? (
                  <p className="text-gray-400 text-xs py-4 text-center font-mono">No cancellations logged on active ledger.</p>
                ) : (
                  bookings.filter(b => b.status === 'cancelled').map(b => (
                    <div key={b.id} className="p-3 bg-red-50 border border-red-100 rounded text-xs flex justify-between items-center">
                      <div>
                        <span className="font-semibold text-brand-navy block">Ref: {b.referenceNumber} ({b.userName})</span>
                        <span className="text-[10px] text-gray-500">Suite Type: {rooms.find(r => r.id === b.roomTypeId)?.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-red-700 block">Surcharge: ₹ {b.cancellationHistory?.cancellationCharge || 0}</span>
                        <span className="text-[10px] text-gray-500">Refund: ₹ {b.cancellationHistory?.refundAmount || 0}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Rescheduling differences auditor */}
            <div className="bg-white rounded-xl border border-gray-150 p-6 shadow-sm">
              <h3 className="font-serif text-base font-bold text-brand-navy mb-4 border-b border-gray-100 pb-2">
                Rescheduling Audits & Adjustments
              </h3>

              <div className="space-y-3">
                {bookings.filter(b => b.rescheduleHistory.length > 0).length === 0 ? (
                  <p className="text-gray-400 text-xs py-4 text-center font-mono">No modified stay events registered inside transaction timelines.</p>
                ) : (
                  bookings.filter(b => b.rescheduleHistory.length > 0).map(b => (
                    <div key={b.id} className="p-3 bg-brand-gold-light/40 border border-brand-gold/25 rounded text-xs space-y-2">
                      <div className="flex justify-between items-center border-b border-brand-gold/15 pb-1">
                        <span className="font-semibold text-brand-navy">Ref: {b.referenceNumber} ({b.userName})</span>
                        <span className="text-[10px] text-brand-gold uppercase font-mono font-bold">Modified online</span>
                      </div>
                      {b.rescheduleHistory.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-[11px] items-center">
                          <div>
                            <span className="text-gray-400 mr-1 block">Shifted stay schedule:</span>
                            <span className="font-mono text-[10px] block">{item.originalCheckIn} to {item.originalCheckOut} → {item.newCheckIn} to {item.newCheckOut}</span>
                          </div>
                          <span className={`font-semibold ${item.differenceAmount >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                            {item.differenceAmount >= 0 ? `+ ₹ ${item.differenceAmount}` : `- ₹ ${Math.abs(item.differenceAmount)}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* Tab 2: Availability Calendar cells representation */}
      {activeSubTab === 'calendar' && (
        <div className="bg-white rounded-xl border border-gray-150 p-6 shadow-sm space-y-6" id="availability-grid-control">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-4">
            <div>
              <h3 className="font-serif text-xl font-bold text-brand-navy flex items-center gap-2">
                📂 Live Grid Matrix: Calendar Scheduler
              </h3>
              <p className="text-xs text-gray-400 mt-1">Day-by-day cell representation detailing active reservations, maintenance blocks, and vacancies during {MONTHS_LABELS[calendarMonth]} 2026.</p>
            </div>

            {/* Toggle Calendar month */}
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => setCalendarMonth(prev => Math.max(0, prev - 1))}
                className="p-1 px-3 border border-gray-200 text-gray-700 text-xs font-semibold rounded hover:bg-gray-100 uppercase"
              >
                Previous Mo
              </button>
              <span className="text-sm font-bold font-serif text-brand-navy min-w-[70px] text-center">
                {MONTHS_LABELS[calendarMonth]} 2026
              </span>
              <button 
                onClick={() => setCalendarMonth(prev => Math.min(11, prev + 1))}
                className="p-1 px-3 border border-gray-200 text-gray-700 text-xs font-semibold rounded hover:bg-gray-100 uppercase"
              >
                Next Mo
              </button>
            </div>
          </div>

          {/* Color Code Legend */}
          <div className="flex flex-wrap gap-4 text-xs font-mono border-b border-gray-100 pb-3">
            <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 bg-green-500 rounded" /> Available / Vacant</span>
            <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 bg-yellow-500 rounded" /> Reserved Slot (Slated)</span>
            <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 bg-red-500 rounded" /> Occupied (Checked-In)</span>
            <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 bg-gray-400 rounded" /> Maintenance / Blocked</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[800px]">
              <thead>
                <tr className="border-b border-gray-300 bg-[#FCFAF5] font-mono uppercase text-[9px] text-gray-500">
                  <th className="py-3 px-2 sticky left-0 bg-[#FCFAF5] z-10 w-44">Suite Type class</th>
                  {/* Generate calendar column indexes */}
                  {Array.from({ length: 30 }, (_, i) => i + 1).map(day => (
                    <th key={day} className="py-2 text-center border-l w-10">{day}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rooms.map(room => (
                  <tr key={room.id} className="hover:bg-gray-50/50">
                    <td className="py-3 px-2 font-serif font-semibold text-brand-navy text-[11px] sticky left-0 bg-white z-10 shadow-[2px_0_5px_rgba(0,0,0,0.03)] border-r">
                      {room.name}
                      <span className="block text-[8px] text-gray-400 -mt-0.5 font-mono">Tiers: {room.maxRooms} rows max</span>
                    </td>
                    
                    {Array.from({ length: 30 }, (_, dayOffset) => {
                      const dayVal = dayOffset + 1;
                      const dString = `2026-${String(calendarMonth + 1).padStart(2, '0')}-${String(dayVal).padStart(2, '0')}`;
                      
                      // Map state for this particular date from availabilityTimeline
                      const matchState = availabilityTimeline.find(t => t.date === dString && t.roomTypeId === room.id);
                      
                      let cellClass = "bg-green-500 text-white";
                      let tooltip = "Green: Available for booking";

                      if (matchState) {
                        const { occupied, reserved, maintenance } = matchState;
                        if (occupied >= room.maxRooms) {
                          cellClass = "bg-red-500 text-white";
                          tooltip = "Red: Fully Occupied / Checked-In";
                        } else if (occupied + reserved >= room.maxRooms) {
                          cellClass = "bg-yellow-500 text-black font-semibold";
                          tooltip = "Yellow: Reserved Slates";
                        } else if (maintenance >= room.maxRooms) {
                          cellClass = "bg-gray-400 text-white";
                          tooltip = "Maintenance code";
                        } else if (occupied > 0 || reserved > 0) {
                          // Partial booked
                          cellClass = "bg-green-600/60 border border-yellow-500 text-black";
                          tooltip = `Partial: Occupied ${occupied}, Reserved ${reserved}, Vacant ${matchState.available}`;
                        }
                      }

                      return (
                        <td 
                          key={dayVal} 
                          title={tooltip}
                          className={`border-l border-b border-gray-200 text-center text-[10px] py-2 cursor-help transition-all ${cellClass}`}
                          onClick={() => alert(`Covenant audit timeline: ${room.name} on ${dString}\nState details: ${tooltip}`)}
                        >
                          {matchState ? matchState.available : room.maxRooms}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* Tab 3: Approvals Desk */}
      {activeSubTab === 'bookings' && (
        <div className="bg-white rounded-xl border border-gray-150 shadow-sm overflow-hidden" id="admin-approvals-table">
          <div className="p-4 border-b border-gray-100 bg-[#FCFAF5]">
            <h3 className="font-serif text-lg text-brand-navy font-bold">Covenant Approvals Desk: Member & RCP Bookings</h3>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-300 bg-gray-50 uppercase font-mono text-[9px] text-gray-500">
                <th className="py-3 px-4">Ref & Stay Period</th>
                <th className="py-3 font-semibold">User Profile Detail</th>
                <th className="py-3">Suite tier selection</th>
                <th className="py-3">Deposit Settled</th>
                <th className="py-3 text-center">Status Badge</th>
                <th className="py-3 text-right px-4">Actions Override</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bookings.map(b => {
                const room = rooms.find(r => r.id === b.roomTypeId)!;
                return (
                  <tr key={b.id} className="hover:bg-gray-50/50">
                    <td className="py-4 px-4 space-y-1">
                      <span className="text-xs font-mono font-bold text-brand-gold bg-brand-navy px-2 py-0.5 rounded">
                        {b.referenceNumber}
                      </span>
                      <span className="block text-[11px] text-gray-500 font-mono">📅 {b.checkIn} to {b.checkOut}</span>
                    </td>

                    <td className="py-4 font-semibold text-brand-navy">
                      <div>
                        {b.userName}
                        <span className="block text-[9px] text-gray-500 font-mono tracking-widest uppercase">
                          {b.userRole === 'member' ? 'Resident Member' : `RCP Guest: ${b.affiliatedClubName}`}
                        </span>
                        {b.idProofFileName ? (
                          <a 
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              alert(`Digital ID Proof Vault Scan:\n• Stayer Name: ${b.guestDetails?.guestName || b.userName}\n• ID Document: ${b.guestDetails?.govIdType.toUpperCase()} (${b.guestDetails?.govIdNumber || 'N/A'})\n• Encrypted Scan Filename: ${b.idProofFileName}\n\nStatus: Securely registered and cleared to check-in.`);
                            }}
                            className="inline-block text-[9px] font-mono font-bold text-green-700 bg-green-50 border border-green-200 rounded px-1.5 py-0.5 mt-1"
                          >
                            🛡️ Scan Verified ({b.idProofFileName})
                          </a>
                        ) : (
                          <span className="inline-block text-[9px] font-mono text-gray-400 italic">No Scan Attached</span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 text-xs">
                      <span className="font-semibold">{room?.name}</span>
                      <span className="block text-[10px] text-gray-400">Occupants: {b.adults} Adults {b.children > 0 && `, ${b.children} kids`}</span>
                      {b.mealPlan && b.mealPlan !== 'ep' && (
                        <div className="mt-1">
                          <span className="inline-block text-[9px] font-mono font-semibold text-brand-gold bg-brand-navy px-1.5 py-0.5 rounded uppercase">
                            🍽️ Meal: {b.mealPlan.toUpperCase()} (₹{b.mealPlanCost?.toLocaleString('en-IN')})
                          </span>
                        </div>
                      )}
                      {b.diningOrders && b.diningOrders.length > 0 && (
                        <div className="mt-1">
                          <span className="inline-block text-[9px] font-mono font-bold text-white bg-blue-600 px-1.5 py-0.5 rounded uppercase">
                            🍹 Room Meal Orders ({b.diningOrders.length})
                          </span>
                        </div>
                      )}
                    </td>

                    <td className="py-4 text-xs">
                      <div>
                        <span className="font-bold">₹ {b.amountPaid.toLocaleString('en-IN')}</span> Paid
                        <span className="block text-[9px] text-gray-400">Total Charged: ₹{b.totalAmount.toLocaleString('en-IN')}</span>
                      </div>
                    </td>

                    <td className="py-4 text-center">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        b.status === 'occupied' 
                          ? 'bg-red-100 text-red-800' 
                          : b.status === 'approved' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-500'
                      }`}>
                        {b.status}
                      </span>
                    </td>

                    <td className="py-4 text-right px-4">
                      <div className="flex gap-1.5 justify-end">
                        {b.status === 'approved' && (
                          <button
                            onClick={() => onUpdateBookingStatus(b.id, 'occupied')}
                            className="px-2 py-1 bg-brand-navy text-brand-gold border border-brand-gold/30 text-[10px] font-bold uppercase rounded"
                            title="Induct guest checking in"
                          >
                            Check-In
                          </button>
                        )}
                        {b.status === 'occupied' && (
                          <button
                            onClick={() => onUpdateBookingStatus(b.id, 'checked_out', 'completed')}
                            className="px-2 py-1 bg-green-500 hover:bg-green-600 text-white text-[10px] font-bold uppercase rounded"
                            title="Complete billing checkout"
                          >
                            Check-Out
                          </button>
                        )}
                        {b.status !== 'cancelled' && b.status !== 'checked_out' && (
                          <button
                            onClick={() => {
                              onUpdateBookingStatus(b.id, 'cancelled', 'refunded');
                              alert("Reservation terminated and refund dispatch flags processed.");
                            }}
                            className="p-1 border border-red-200 text-red-600 bg-red-50 rounded hover:bg-red-100"
                            title="Override cancellation terminate"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 4: Suite Management details */}
      {activeSubTab === 'inventory' && (
        <div className="space-y-6" id="suite-inventory-management-wrapper">

          {/* Top level KPI counts specific to rooms management */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 bg-[#FCFAF5] p-4 rounded-xl border border-brand-gold/15">
            <div className="p-3 bg-white border border-gray-150 rounded shadow-sm text-center">
              <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-400">Total Classes</span>
              <span className="font-serif text-lg font-bold text-brand-navy">{rooms.length} Suites</span>
            </div>
            <div className="p-3 bg-white border border-gray-150 rounded shadow-sm text-center">
              <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-400">Active (Online)</span>
              <span className="text-sm font-bold text-green-700 font-mono">● {rooms.filter(r => r.status === 'active' || !r.status).length} Rooms</span>
            </div>
            <div className="p-3 bg-white border border-gray-150 rounded shadow-sm text-center">
              <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-400">In-Active (Hidden)</span>
              <span className="text-sm font-bold text-gray-400 font-mono">○ {rooms.filter(r => r.status === 'inactive').length} Rooms</span>
            </div>
            <div className="p-3 bg-white border border-gray-150 rounded shadow-sm text-center">
              <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-400">Blocked (Maint.)</span>
              <span className="text-sm font-bold text-red-600 font-mono">■ {rooms.filter(r => r.status === 'blocked').length} Rooms</span>
            </div>
            <div className="p-3 bg-white border border-gray-150 rounded shadow-sm text-center col-span-2 lg:col-span-1">
              <span className="block text-[8px] font-mono uppercase tracking-widest text-gray-400">Total Capacity Slices</span>
              <span className="font-serif text-lg font-bold text-brand-navy">{rooms.reduce((sum, r) => sum + r.maxRooms, 0)} Units</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="suite-inventory-management">
            
            {/* List existing suite parameters */}
            <div className="lg:col-span-2 bg-white rounded-xl border border-gray-150 p-6 shadow-sm space-y-6">
              
              <div className="border-b border-gray-100 pb-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="font-serif text-lg font-bold text-brand-navy">Estate Suite Registry</h3>
                  <p className="text-xs text-gray-400 mt-1">Table registry of club rooms, pricing structures, features, and active commissioning status.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateForm(true);
                      setShowImportDrawer(false);
                      setEditingRoomId(null);
                    }}
                    className="px-3 py-1.5 bg-[#0F2344] hover:bg-[#1a3869] text-[#D4AF37] border border-[#D4AF37]/30 text-xs font-bold uppercase rounded flex items-center gap-1 shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" /> Commission Suite
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowImportDrawer(true);
                      setShowCreateForm(false);
                      setEditingRoomId(null);
                    }}
                    className="px-3 py-1.5 border border-[#D4AF37] text-brand-navy hover:bg-[#FCFAF5] text-xs font-bold rounded uppercase flex items-center gap-1 shrink-0"
                  >
                    <Upload className="h-3.5 w-3.5" /> Import Data
                  </button>
                  <button
                    type="button"
                    onClick={handleExportRoomsJSON}
                    className="px-2.5 py-1.5 border border-gray-200 text-gray-700 text-xs font-semibold rounded uppercase hover:bg-gray-100 shrink-0"
                    title="Export Dataset to JSON"
                  >
                    Export JSON
                  </button>
                  <button
                    type="button"
                    onClick={handleExportRoomsCSV}
                    className="px-2.5 py-1.5 border border-gray-200 text-gray-700 text-xs font-semibold rounded uppercase hover:bg-gray-100 shrink-0"
                    title="Export Dataset to CSV Spreadsheet"
                  >
                    Export CSV
                  </button>
                </div>
              </div>

              {/* Sub-tab quick search & filtering panel */}
              <div className="bg-[#FCFAF5] border border-[#D4AF37]/15 p-4 rounded-lg flex flex-col md:flex-row gap-3 items-center">
                <div className="w-full md:w-1/3 relative">
                  <input
                    type="text"
                    placeholder="Search suite name / description..."
                    value={roomSearchQuery}
                    onChange={e => setRoomSearchQuery(e.target.value)}
                    className="w-full text-xs pl-8 pr-3 py-2 bg-white border border-gray-300 rounded focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] outline-none"
                  />
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-gray-400" />
                </div>

                <div className="w-full md:w-1/3 flex items-center space-x-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 shrink-0">Status:</label>
                  <select
                    value={roomStatusFilter}
                    onChange={e => setRoomStatusFilter(e.target.value as any)}
                    className="w-full text-xs px-2 py-1.5 bg-white border border-gray-300 rounded outline-none"
                  >
                    <option value="all">All Statuses</option>
                    <option value="active">Active Tiers</option>
                    <option value="inactive">In-Active Tiers</option>
                    <option value="blocked">Blocked Tiers</option>
                  </select>
                </div>

                <div className="w-full md:w-1/3 flex items-center space-x-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 shrink-0">Tariff:</label>
                  <select
                    value={roomTariffFilter}
                    onChange={e => setRoomTariffFilter(e.target.value as any)}
                    className="w-full text-xs px-2 py-1.5 bg-white border border-gray-300 rounded outline-none"
                  >
                    <option value="all">All Tariffs</option>
                    <option value="standard">Standard (&lt; ₹4500)</option>
                    <option value="premium">Premium (&gt;= ₹4500)</option>
                  </select>
                </div>
              </div>

              {/* Filter Room listing items */}
              {(() => {
                const filteredRooms = rooms.filter(room => {
                  const searchLower = roomSearchQuery.toLowerCase();
                  const matchesSearch = room.name.toLowerCase().includes(searchLower) || 
                                       room.description.toLowerCase().includes(searchLower) ||
                                       room.id.toLowerCase().includes(searchLower);
                  
                  const statusVal = room.status || 'active';
                  const matchesStatus = roomStatusFilter === 'all' || statusVal === roomStatusFilter;
                  
                  const matchesTariff = roomTariffFilter === 'all' || 
                    (roomTariffFilter === 'standard' && room.tariff < 4500) || 
                    (roomTariffFilter === 'premium' && room.tariff >= 4500);

                  return matchesSearch && matchesStatus && matchesTariff;
                });

                if (filteredRooms.length === 0) {
                  return (
                    <div className="text-center py-12 border border-dashed border-gray-200 rounded-lg text-gray-400 font-mono text-xs">
                      ✖ No commissioned suite categories match specified filters.
                    </div>
                  );
                }

                return (
                  <div className="overflow-x-auto border rounded-xl shadow-sm border-gray-150">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-gray-300 bg-[#FCFAF5] font-mono text-[9px] uppercase text-gray-500">
                          <th className="py-3 px-4">Suite Tier classification</th>
                          <th className="py-3 px-2">Nightly Tariff</th>
                          <th className="py-3 px-2">Occupants</th>
                          <th className="py-3 px-2">Inventory</th>
                          <th className="py-3 px-2">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredRooms.map(room => (
                          <tr key={room.id} className="hover:bg-gray-50/50">
                            
                            {/* Suite description details */}
                            <td className="py-3 px-4 flex items-center space-x-3">
                              <img 
                                src={room.image} 
                                alt={room.name} 
                                className="w-12 h-12 object-cover rounded border border-gray-200 animate-fadeIn" 
                                referrerPolicy="no-referrer"
                              />
                              <div>
                                <span className="font-serif font-bold text-brand-navy block text-[13px]">{room.name}</span>
                                <span className="block text-[9px] text-[#D4AF37] font-mono tracking-widest uppercase">ID: {room.id}</span>
                                <span className="block text-[10px] text-gray-500 line-clamp-1 max-w-[200px]">{room.description}</span>
                              </div>
                            </td>

                            {/* Price */}
                            <td className="py-3 px-2 font-semibold text-brand-navy font-mono text-xs">
                              ₹ {room.tariff.toLocaleString('en-IN')}
                            </td>

                            {/* Occupancy */}
                            <td className="py-3 px-2 text-gray-650 text-[11px]">
                              {room.occupancy}
                            </td>

                            {/* Max Inventory */}
                            <td className="py-3 px-2 font-mono text-gray-500 text-[11px]">
                              {room.maxRooms} rows max
                            </td>

                            {/* Status Badge */}
                            <td className="py-3 px-2">
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                                (room.status === 'active' || !room.status) 
                                  ? 'bg-green-100 text-green-800' 
                                  : room.status === 'blocked' 
                                    ? 'bg-amber-100 text-[#D4AF37]' 
                                    : 'bg-red-100 text-red-800'
                              }`}>
                                {room.status || 'active'}
                              </span>
                            </td>

                            {/* Direct Inline Action Commands */}
                            <td className="py-3 px-4 text-right">
                              <div className="flex gap-1 justify-end">
                                <button
                                  type="button"
                                  onClick={() => setSelectedRoomForView(room)}
                                  className="p-1 px-2 border border-brand-gold text-brand-navy hover:bg-brand-gold-light/40 text-[9px] uppercase font-bold rounded flex items-center gap-0.5"
                                  title="Inspect suite parameters"
                                >
                                  <Eye className="h-3 w-3" /> View
                                </button>
                                
                                {editingRoomId !== room.id ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingRoomId(room.id);
                                      setEditRoomName(room.name);
                                      setEditRoomOccupancy(room.occupancy);
                                      setEditTariff(room.tariff);
                                      setEditInventory(room.maxRooms);
                                      setEditDesc(room.description);
                                      setEditRoomStatus(room.status || 'active');
                                      setEditRoomAmenities(room.amenities.join(', '));
                                      setEditRoomImage(room.image);
                                      setShowCreateForm(false);
                                      setShowImportDrawer(false);
                                    }}
                                    className="p-1 px-2 bg-brand-navy text-[#D4AF37] hover:bg-brand-navy/90 text-[9px] uppercase font-bold rounded flex items-center gap-0.5"
                                    title="Edit properties"
                                  >
                                    <Edit3 className="h-3 w-3" /> Edit
                                  </button>
                                ) : (
                                  <span className="text-[9px] font-mono text-brand-gold uppercase font-bold px-1 animate-pulse">Editing...</span>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleDeleteRoom(room.id)}
                                  className="p-1 text-red-650 hover:bg-red-50 border border-red-200 rounded text-xs"
                                  title="Retire/Delete Category"
                                  disabled={editingRoomId === room.id || rooms.length <= 1}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>

                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()}

              {/* VIEW IN DETAIL MODAL INLINE COMPONENT */}
              {selectedRoomForView && (
                <div className="p-5 border-2 border-brand-gold bg-[#FCFAF5] rounded-xl space-y-4 shadow-md animate-fadeIn" id="details-view-box">
                  <div className="flex justify-between items-center border-b border-brand-gold/15 pb-2">
                    <h4 className="font-serif text-sm font-bold text-brand-navy uppercase tracking-wider flex items-center gap-2">
                      👑 Detailed Room Profile Card: <span className="text-brand-gold">[{selectedRoomForView.id}]</span>
                    </h4>
                    <button 
                      type="button" 
                      onClick={() => setSelectedRoomForView(null)}
                      className="text-xs text-red-700 bg-red-100 hover:bg-red-200 px-2.5 py-1 font-bold uppercase rounded font-mono"
                    >
                      ✕ Close Profile
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1">
                      <img 
                        src={selectedRoomForView.image} 
                        alt={selectedRoomForView.name} 
                        className="w-full h-40 object-cover rounded-md border-2 border-brand-gold/20"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2 text-xs font-serif">
                      <h5 className="font-serif text-base font-bold text-brand-navy leading-tight">{selectedRoomForView.name}</h5>
                      <p className="text-gray-650 italic font-sans">"{selectedRoomForView.description}"</p>
                      
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-brand-gold/10 font-sans">
                        <div>
                          <strong className="text-gray-400 uppercase tracking-widest block text-[8px] font-mono">Nightly Rate:</strong>
                          <span className="font-bold text-brand-navy font-mono text-sm text-green-700">₹ {selectedRoomForView.tariff.toLocaleString('en-IN')}</span>
                        </div>
                        <div>
                          <strong className="text-gray-400 uppercase tracking-widest block text-[8px] font-mono">Maximum Bed Slices:</strong>
                          <span className="font-bold text-brand-navy font-mono">{selectedRoomForView.maxRooms} Suite capacity</span>
                        </div>
                        <div>
                          <strong className="text-gray-400 uppercase tracking-widest block text-[8px] font-mono">Expected Occupants:</strong>
                          <span className="font-bold text-brand-navy">{selectedRoomForView.occupancy}</span>
                        </div>
                        <div>
                          <strong className="text-gray-400 uppercase tracking-widest block text-[8px] font-mono">Active Status Mode:</strong>
                          <span className="font-bold uppercase text-brand-gold">{selectedRoomForView.status || 'active'}</span>
                        </div>
                      </div>

                      <div className="pt-2 font-sans">
                        <strong className="text-gray-400 uppercase tracking-widest block text-[8px] font-mono mb-1">Pre-Seeded Amenities list:</strong>
                        <div className="flex flex-wrap gap-1">
                          {selectedRoomForView.amenities.map((item, idx) => (
                            <span key={idx} className="bg-brand-navy text-[#D4AF37] px-1.5 py-0.5 rounded text-[10px] font-mono">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* IMPORT DRAWER COMPONENT */}
              {showImportDrawer && (
                <div className="p-5 border border-brand-gold/30 bg-[#FCFAF5] rounded-xl space-y-4 animate-scaleUp">
                  <div className="flex justify-between items-center border-b border-brand-gold/15 pb-1">
                    <h4 className="font-serif text-sm font-bold text-brand-navy uppercase tracking-wider">
                      📥 Bulk Import Suite definitions (JSON Format)
                    </h4>
                    <button 
                      type="button"
                      onClick={() => setShowImportDrawer(false)}
                      className="text-xs text-gray-500 hover:text-black font-bold uppercase underline font-mono"
                    >
                      ✕ Close
                    </button>
                  </div>

                  <p className="text-xs text-gray-500 leading-normal">
                    Paste a valid JSON array or a single object of suite records. Schema must follow structure: ID, Name, Description, Occupancy, Tariff (number), MaxRooms (number), status (active/inactive/blocked).
                  </p>

                  <textarea
                    rows={6}
                    value={importText}
                    onChange={e => setImportText(e.target.value)}
                    placeholder={`[\n  {\n    "id": "royal_villa",\n    "name": "Imperial Palace Villa",\n    "description": "Secluded dynamic garden setting with luxury marble baths.",\n    "occupancy": "3 Adults",\n    "tariff": 9500,\n    "maxRooms": 2,\n    "status": "active",\n    "amenities": ["Spa", "Butler", "Balcony"]\n  }\n]`}
                    className="w-full bg-white border border-gray-300 rounded p-2.5 text-xs font-mono focus:border-brand-gold focus:ring-1 focus:ring-brand-gold outline-none"
                  />

                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setImportText('')}
                      className="px-3 py-1 bg-gray-200 rounded text-xs uppercase text-gray-700"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={handleImportRoomsJSON}
                      className="px-4 py-1.5 bg-[#0F2344] text-[#D4AF37] hover:bg-[#1a3869] border border-[#D4AF37]/30 rounded text-xs uppercase font-bold"
                    >
                      Process Import ledger Merge
                    </button>
                  </div>
                </div>
              )}

              {/* COMMISSION NEW SUITE CREATE FORM */}
              {showCreateForm && (
                <form onSubmit={handleCreateRoom} className="p-5 border-2 border-brand-gold bg-[#FCFAF5] rounded-xl space-y-4 animate-scaleUp">
                  <div className="flex justify-between items-center border-b border-brand-gold/15 pb-2">
                    <h4 className="font-serif text-sm font-bold text-brand-navy uppercase tracking-wider">
                      📜 Commission Custom Suite Tier category
                    </h4>
                    <button 
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="text-xs text-gray-400 hover:text-black font-bold uppercase underline font-mono"
                    >
                      ✕ Cancel Form
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Unique category ID (Keyword)</label>
                      <input 
                        type="text"
                        required
                        value={newRoomId}
                        onChange={e => setNewRoomId(e.target.value)}
                        placeholder="e.g. imperial_penthouse (no spaces)"
                        className="w-full text-xs px-2.5 py-1.5 border border-gray-300 rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Display Suite Name</label>
                      <input 
                        type="text"
                        required
                        value={newRoomName}
                        onChange={e => setNewRoomName(e.target.value)}
                        placeholder="e.g. Imperial Penthouse Suite"
                        className="w-full text-xs px-2.5 py-1.5 border border-gray-300 rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-1 font-mono">Nightly Tariff Rate (INR)</label>
                      <input 
                        type="number"
                        min="100"
                        required
                        value={newRoomTariff}
                        onChange={e => setNewRoomTariff(Number(e.target.value))}
                        className="w-full text-xs px-2.5 py-1.5 border border-gray-300 rounded bg-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-1 font-mono">Available Unit Inventory Slices</label>
                      <input 
                        type="number"
                        min="1"
                        required
                        value={newRoomMaxRooms}
                        onChange={e => setNewRoomMaxRooms(Number(e.target.value))}
                        className="w-full text-xs px-2.5 py-1.5 border border-gray-300 rounded bg-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Maximum Occupancy limits</label>
                      <input 
                        type="text"
                        value={newRoomOccupancy}
                        onChange={e => setNewRoomOccupancy(e.target.value)}
                        placeholder="e.g. 3 Adults, 2 Children"
                        className="w-full text-xs px-2.5 py-1.5 border border-gray-300 rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Initial Status Active Code</label>
                      <select
                        value={newRoomStatus}
                        onChange={e => setNewRoomStatus(e.target.value as any)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-gray-300 rounded text-gray-700"
                      >
                        <option value="active">Active (Available today)</option>
                        <option value="inactive">In-Active (Offline Draft)</option>
                        <option value="blocked">Blocked (Restricted / Maintenance)</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                       <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Amenities Tags (Comma-separated List)</label>
                       <input 
                         type="text"
                         value={newRoomAmenities}
                         onChange={e => setNewRoomAmenities(e.target.value)}
                         placeholder="Wi-Fi, Butler, Jacuzzi, Courtyard View, Champagne Platter"
                         className="w-full text-xs px-2.5 py-1.5 border border-gray-300 rounded bg-white"
                       />
                     </div>
                     <div className="md:col-span-2">
                       <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Image URL path link</label>
                       <input 
                         type="text"
                         value={newRoomImage}
                         onChange={e => setNewRoomImage(e.target.value)}
                         className="w-full text-xs px-2.5 py-1.5 border border-gray-300 rounded bg-white"
                       />
                     </div>
                     <div className="md:col-span-2">
                       <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Suite Description / Heritage significance</label>
                       <textarea 
                         value={newRoomDescription}
                         onChange={e => setNewRoomDescription(e.target.value)}
                         rows={2}
                         placeholder="Describe majestic pillars, fireplace or garden features..."
                         className="w-full text-xs px-2.5 py-1.5 border border-gray-300 rounded bg-white"
                       />
                     </div>
                  </div>

                  <div className="flex gap-2 justify-end border-t border-gray-200 pt-3">
                    <button 
                      type="button" 
                      onClick={() => setShowCreateForm(false)}
                      className="px-3.5 py-1.5 border border-gray-300 text-gray-600 bg-white rounded text-xs uppercase"
                    >
                      Close Form
                    </button>
                    <button 
                      type="submit"
                      className="px-4 py-1.5 bg-[#0F2344] text-[#D4AF37] hover:bg-[#1a3869] border border-[#D4AF37]/30 rounded text-xs uppercase font-bold"
                    >
                      Commission Live Category
                    </button>
                  </div>
                </form>
              )}

              {/* Expanded inline Editor fieldset if active */}
              {editingRoomId && (
                <div className="p-5 border-2 border-brand-gold/40 bg-[#FCFAF5] rounded-xl space-y-4 animate-scaleUp">
                  <div className="flex justify-between items-center border-b border-brand-gold/15 pb-2">
                    <h4 className="font-serif text-sm font-bold text-brand-navy uppercase tracking-wider">
                      🔄 Category Override Properties: {editingRoomId}
                    </h4>
                    <button 
                      onClick={() => setEditingRoomId(null)}
                      className="text-xs text-gray-500 underline hover:text-black font-semibold"
                    >
                      Close Form
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Suite Name</label>
                      <input 
                        type="text"
                        value={editRoomName}
                        onChange={e => setEditRoomName(e.target.value)}
                        className="w-full text-xs px-2 py-1.5 border border-gray-300 rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Max Bed Occupancy</label>
                      <input 
                        type="text"
                        value={editRoomOccupancy}
                        onChange={e => setEditRoomOccupancy(e.target.value)}
                        className="w-full text-xs px-2 py-1.5 border border-gray-300 rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Nightly Tariff Rate (INR)</label>
                      <input 
                        type="number"
                        value={editTariff}
                        onChange={e => setEditTariff(Number(e.target.value))}
                        className="w-full text-xs px-2 py-1.5 border border-gray-300 rounded bg-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Max Bed Capacity Rows</label>
                      <input 
                        type="number"
                        value={editInventory}
                        onChange={e => setEditInventory(Number(e.target.value))}
                        className="w-full text-xs px-2 py-1.5 border border-gray-300 rounded bg-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-505 mb-1">Tier Status</label>
                      <select
                        value={editRoomStatus}
                        onChange={e => setEditRoomStatus(e.target.value as any)}
                        className="w-full text-xs px-2 py-1.5 bg-white border border-gray-300 rounded"
                      >
                        <option value="active">Active (Online for members)</option>
                        <option value="inactive">In-Active (Offline / Hidden)</option>
                        <option value="blocked">Blocked (Restricted / Maintenance)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-505 mb-1">Preview Image Link URL</label>
                      <input 
                        type="text"
                        value={editRoomImage}
                        onChange={e => setEditRoomImage(e.target.value)}
                        className="w-full text-xs px-2 py-1.5 border border-gray-300 rounded bg-white"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-505 mb-1">Suite Amenities (Comma-separated)</label>
                      <input 
                        type="text"
                        value={editRoomAmenities}
                        onChange={e => setEditRoomAmenities(e.target.value)}
                        className="w-full text-xs px-2 py-1.5 border border-gray-300 rounded bg-white"
                        placeholder="Butler, Verandah, Private Bar, Wi-Fi"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-505 mb-1">General Description</label>
                      <textarea 
                        value={editDesc}
                        onChange={e => setEditDesc(e.target.value)}
                        rows={2}
                        className="w-full text-xs px-2 py-1.5 border border-gray-300 rounded bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end border-t border-gray-200 pt-3">
                    <button 
                      type="button"
                      onClick={() => setEditingRoomId(null)}
                      className="px-3 py-1.5 border border-gray-300 text-gray-700 bg-white rounded text-xs uppercase"
                    >
                      Cancel Edit
                    </button>
                    <button 
                      type="button"
                      onClick={() => handleEditRoomSubmit(editingRoomId)}
                      className="px-4 py-1.5 bg-brand-navy text-brand-gold border border-brand-gold/30 rounded text-xs uppercase font-bold"
                    >
                      Deploy Suite Changes
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* Manage Stay Conditions sidebar */}
            <form onSubmit={handleSaveConfigs} className="bg-[#FCFAF5] border border-brand-gold/25 p-6 rounded-xl shadow-sm space-y-6">
              <div>
                <span className="text-[10px] text-brand-gold font-mono uppercase tracking-widest block">Conditions Setup</span>
                <h3 className="font-serif text-lg font-bold text-brand-navy">Administrative Stay Rules</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Maximum Consecutive nights Stay</label>
                  <input 
                    type="number"
                    min="1"
                    max="365"
                    value={maxStay}
                    onChange={e => setMaxStay(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 bg-white border border-gray-300 rounded outline-none"
                    id="admin-max-stay"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Advance Booking Period Limit (Days)</label>
                  <input 
                    type="number"
                    min="7"
                    max="120"
                    value={advBooking}
                    onChange={e => setAdvBooking(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 bg-white border border-gray-300 rounded outline-none"
                    id="admin-adv-booking"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Required Advance Deposit Percentage</label>
                  <select
                    value={advPaymentPct}
                    onChange={e => setAdvPaymentPct(Number(e.target.value))}
                    className="w-full text-xs px-2 py-2 bg-white border border-gray-300 rounded"
                    id="admin-adv-payment"
                  >
                    <option value="25">25% Advance payment Settle</option>
                    <option value="50">50% Advance payment Settle</option>
                    <option value="100">100% Full prepayment Settle</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Extra Rollaway Bed surcharge fee (₹/N)</label>
                  <input 
                    type="number"
                    value={extraBgCharge}
                    onChange={e => setExtraBgCharge(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 bg-white border border-gray-300 rounded outline-none"
                    id="admin-extra-charge"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Tax Indices SGST / CGST (Percent)</label>
                  <input 
                    type="number"
                    value={taxRatePct}
                    onChange={e => setTaxRatePct(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 bg-white border border-gray-300 rounded outline-none"
                    id="admin-tax-pct"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-brand-navy text-brand-gold hover:bg-brand-navy/95 border border-brand-gold/30 rounded text-xs uppercase font-bold tracking-wider hover:shadow-md transition-all"
                id="btn-save-admin-configs"
              >
                Deploy Global Settings Override
              </button>
            </form>

          </div>
        </div>
      )}

      {/* Tab 5: Billing register list details */}
      {activeSubTab === 'billing' && (
        <div className="bg-white rounded-xl border border-gray-150 p-6 shadow-sm space-y-6" id="billing-register-admin">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="font-serif text-lg font-bold text-brand-navy mb-1">Tax Invoices register logs</h3>
            <p className="text-xs text-gray-400">Track paid versus outstanding receivable accounts generated per stay timeline.</p>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-300 bg-gray-50 uppercase font-mono text-[9px] text-gray-500">
                <th className="py-2.5 px-3">Invoice Number</th>
                <th className="py-2.5">Member details</th>
                <th className="py-2.5">Stay Tariffs sum</th>
                <th className="py-2.5">Meal & Dining</th>
                <th className="py-2.5">Taxes sum</th>
                <th className="py-2.5">Advance Paid Settle</th>
                <th className="py-2.5">Outstanding Bal</th>
                <th className="py-2.5 text-right px-3">Gateway Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-mono text-[11px]">
              {bookings.map(b => {
                const outstanding = b.totalAmount - b.amountPaid;
                const culinaryCharges = (b.mealPlanCost || 0) + (b.foodCharges || 0);
                return (
                  <tr key={b.id} className="hover:bg-gray-50/50">
                    <td className="py-3 px-3 font-semibold text-brand-navy select-all">INV-{b.referenceNumber}</td>
                    <td className="py-3 select-none font-sans">{b.userName}</td>
                    <td className="py-3">₹ {(b.baseTariff + b.extraCharges).toLocaleString('en-IN')}</td>
                    <td className="py-3 text-brand-gold font-bold">₹ {culinaryCharges.toLocaleString('en-IN')}</td>
                    <td className="py-3">₹ {b.taxes.toLocaleString('en-IN')}</td>
                    <td className="py-3 text-green-700 font-semibold">₹ {b.amountPaid.toLocaleString('en-IN')}</td>
                    <td className={`py-3 font-semibold ${outstanding > 0 ? 'text-amber-700' : 'text-gray-500'}`}>
                      ₹ {outstanding.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 text-right px-3 uppercase text-gray-500">{b.paymentMethod || 'UPI GCST'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 6: Tally ERP timeline synchronization */}
      {activeSubTab === 'reports_tally' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="tally-reports-container">
          
          {/* Tally sync dashboard */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-150 p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-brand-navy flex items-center gap-2">
                  <Database className="h-5 w-5 text-brand-gold" /> Tally ERP 9 Integration Gateway
                </h3>
                <p className="text-xs text-gray-400 mt-1">Automatic cron updates dispatch transactions ledger data to Tally SOAP endpoint every 15 minutes.</p>
              </div>

              <button
                type="button"
                onClick={handleTallyTrigger}
                disabled={isSyncing}
                className="px-4 py-2 bg-brand-navy hover:bg-brand-navy/95 border border-brand-gold/30 text-brand-gold text-xs font-bold uppercase tracking-wider rounded transition-all flex items-center gap-2"
                id="btn-force-tally"
              >
                <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Synchronizing accounts...' : 'Force Ledgers Sync'}
              </button>
            </div>

            {/* Simulated Queued registers */}
            <div className="p-3 bg-brand-gold-light/40 border border-brand-gold/20 rounded text-xs flex justify-between items-center">
              <span>Retry Buffer Queue: <strong className="text-brand-navy">0 items left</strong></span>
              <span className="text-[10px] text-green-700 font-mono tracking-widest uppercase font-bold">⚡ All systems synchronized</span>
            </div>

            {/* Sync timeline */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-700">Tally XML/SOAP Transaction Logs</h4>
              
              <div className="space-y-3 font-mono text-[11px]% leading-relaxed">
                {tallyLogs.map(log => (
                  <div 
                    key={log.id} 
                    className={`p-3.5 border rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 ${
                      log.status === 'success' 
                        ? 'bg-green-50/60 border-green-200' 
                        : 'bg-red-50/60 border-red-200'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-semibold text-gray-400">{log.timestamp.replace('T', ' ').replace('Z', '')}</span>
                        <span className="text-[10px] font-bold text-brand-navy bg-brand-navy/10 px-1.5 py-0.5 rounded uppercase">
                          {log.syncType} register
                        </span>
                      </div>
                      <p className="text-xs text-gray-750 font-normal">{log.message}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`text-[10px] font-bold uppercase font-mono px-2 py-0.5 rounded ${
                        log.status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-105 text-red-800'
                      }`}>
                        {log.status === 'success' ? '✔ Sync SUCCESS' : '✖ Sync ERROR'}
                      </span>
                      {log.recordsSynced > 0 && <span className="block text-[10px] text-gray-400 mt-1">Records matched: {log.recordsSynced}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Settle limits notes cards */}
          <div className="bg-[#FCFAF5] border border-brand-gold/25 p-6 rounded-xl shadow-sm space-y-4">
            <h4 className="font-serif text-base text-brand-navy font-bold">Tally Mapping details</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Grand Heritage ledgers map automatically to specified credit entries:
              <br /><br />
              • <strong>Asset class ledger</strong> mapped to SBI Bank (Current A/C No: 494021-00)
              <br /><br />
              • <strong>Taxes indices SGST/CGST</strong> synced to Central & State Excise Accounts (O-991)
              <br /><br />
              • <strong>Revenue entries cottage</strong>, deluxe allocations mapped to Hospitality services logs accounts register.
            </p>
          </div>

        </div>
      )}

    </div>
  );
}
