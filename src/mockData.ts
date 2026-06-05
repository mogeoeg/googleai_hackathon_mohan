import { RoomTypeInfo, Booking, BookingConfig, TallySyncLog, UserProfile, RoomAvailabilityStatus } from './types';

// Pre-seeded rooms
export const INITIAL_ROOM_SETTINGS: RoomTypeInfo[] = [
  {
    id: 'cottage',
    name: 'Heritage Luxury Cottage',
    description: 'A secluded private colonial-style sanctuary. Stately wooden furnishings, a cozy fireplace, and an elegant private verandah opening to the lush lawns of the estate.',
    occupancy: '2 Adults, 1 Child',
    amenities: ['Private Verandah', 'Fireplace', '24/7 Butler Service', 'Free Highspeed Wi-Fi', 'Luxury Linens', 'Heritage Tea Selection', 'Espresso Maker'],
    tariff: 6000,
    maxRooms: 1,
    availableRooms: 1,
    taxRate: 0.18,
    image: 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&q=80&w=800',
    status: 'active'
  },
  {
    id: 'exec_suite',
    name: 'Executive Suite',
    description: 'Magnificent and spacious, featuring a dedicated workspace, historic high ceilings, separate lounge area, and luxurious colonial aesthetics tailored for the modern leader.',
    occupancy: '2 Adults, 2 Children',
    amenities: ['Executive Workspace', 'Plush Lounge', 'Marble Bath', 'Wi-Fi 6', 'SMART Mini Bar', 'Walk-in Wardrobe', 'Pillow Menu'],
    tariff: 4750,
    maxRooms: 4,
    availableRooms: 4,
    taxRate: 0.18,
    image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&q=80&w=800',
    status: 'active'
  },
  {
    id: 'suite',
    name: 'Royal Heritage Suite',
    description: 'Palatial heritage design blended with majestic Indian accents. Features elaborate hand-carved pillars, antique writing bureau, and classical high windows.',
    occupancy: '2 Adults, 2 Children',
    amenities: ['Traditional Decor', 'Heritage Bureau', 'Clawfoot Tub', 'Ambient Acoustic System', 'Valet Service', 'Welcome Platter'],
    tariff: 4500,
    maxRooms: 3,
    availableRooms: 3,
    taxRate: 0.18,
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&q=80&w=800',
    status: 'active'
  },
  {
    id: 'deluxe',
    name: 'Deluxe Heritage Room',
    description: 'Understated luxury with antique aesthetics and modern conveniences. Features high-class comforts, plush king bed, and views of the historic central courtyard.',
    occupancy: '2 Adults, 1 Child',
    amenities: ['Courtyard View', 'King Size Bed', 'Premium Rainshower', 'Tea/Coffee Curator', 'Smart LED TV', 'In-room Safe'],
    tariff: 4150,
    maxRooms: 6,
    availableRooms: 6,
    taxRate: 0.18,
    image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&q=80&w=800',
    status: 'active'
  }
];

// Pre-seeded users simulation
export const PRE_SEEDED_USERS: UserProfile[] = [
  {
    id: 'usr-1',
    name: 'Suresh Kumar',
    email: 'suresh.kumar@madrasclub.org',
    role: 'member',
    memberId: 'MHC-1847',
    clubCardExpiry: '12/2028',
    balance: 15400
  },
  {
    id: 'usr-2',
    name: 'Rajesh Naidu',
    email: 'rajesh.naidu@golfclub.com',
    role: 'rcp',
    affiliatedClub: 'Royal Golf Club Bangalore',
    rcpMembershipNumber: 'RGC-5421',
    verificationDetails: 'Reciprocal Membership Letter verified till Sept 2026'
  },
  {
    id: 'usr-3',
    name: 'Siddharth Roy',
    email: 'admin@heritageclub.org',
    role: 'admin'
  }
];

export const INITIAL_CONFIG: BookingConfig = {
  maxStayDays: 30,
  advanceBookingDays: 60,
  advancePaymentPercentage: 50, // 50% advance standard
  extraPersonCharge: 1200,
  taxRate: 0.18
};

// Seed bookings to display gorgeous charts (with dynamic dates based on current year 2026)
// To prevent layout errors on calendar view, we use month strings centered around June 2026
const d = (daysOffset: number): string => {
  const base = new Date('2026-06-04T12:00:00Z');
  base.setDate(base.getDate() + daysOffset);
  return base.toISOString().split('T')[0];
};

export const PRE_SEEDED_BOOKINGS: Booking[] = [
  {
    id: 'res-401',
    referenceNumber: 'GHC-2026-0641',
    checkIn: d(-10),
    checkOut: d(-7),
    roomTypeId: 'cottage',
    adults: 2,
    children: 1,
    extraPersons: 0,
    baseTariff: 18000, // 3 nights @ 6000
    taxes: 3240, // 18%
    extraCharges: 0,
    totalAmount: 21240,
    amountPaid: 21240,
    advancePercentage: 100,
    status: 'checked_out',
    paymentStatus: 'completed',
    paymentMethod: 'credit_card',
    userId: 'usr-1',
    userName: 'Suresh Kumar',
    userRole: 'member',
    timestamp: '2026-05-15T10:30:00Z',
    rescheduleHistory: []
  },
  {
    id: 'res-402',
    referenceNumber: 'GHC-2026-0810',
    checkIn: d(1),
    checkOut: d(4),
    roomTypeId: 'exec_suite',
    adults: 2,
    children: 0,
    extraPersons: 1,
    baseTariff: 14250, // 3 nights @ 4750
    taxes: 2565,
    extraCharges: 3600, // 3 nights extra person @ 1200
    totalAmount: 20415,
    amountPaid: 10207.5,
    advancePercentage: 50,
    status: 'approved',
    paymentStatus: 'completed',
    paymentMethod: 'upi',
    userId: 'usr-1',
    userName: 'Suresh Kumar',
    userRole: 'member',
    timestamp: '2026-05-28T14:15:00Z',
    rescheduleHistory: []
  },
  {
    id: 'res-403',
    referenceNumber: 'GHC-2026-0922',
    checkIn: d(3),
    checkOut: d(7),
    roomTypeId: 'suite',
    adults: 2,
    children: 2,
    extraPersons: 0,
    baseTariff: 18000, // 4 nights @ 4500
    taxes: 3240,
    extraCharges: 0,
    totalAmount: 21240,
    amountPaid: 5310,
    advancePercentage: 25,
    status: 'approved',
    paymentStatus: 'completed',
    paymentMethod: 'net_banking',
    userId: 'usr-2',
    userName: 'Rajesh Naidu',
    userRole: 'rcp',
    affiliatedClubName: 'Royal Golf Club Bangalore',
    rcpMembershipNumber: 'RGC-5421',
    timestamp: '2026-06-01T09:00:00Z',
    rescheduleHistory: []
  },
  {
    id: 'res-404',
    referenceNumber: 'GHC-2026-1104',
    checkIn: d(-2),
    checkOut: d(1),
    roomTypeId: 'deluxe',
    adults: 1,
    children: 0,
    extraPersons: 0,
    baseTariff: 12450, // 3 nights @ 4150
    taxes: 2241,
    extraCharges: 0,
    totalAmount: 14691,
    amountPaid: 14691,
    advancePercentage: 100,
    status: 'occupied',
    paymentStatus: 'completed',
    paymentMethod: 'debit_card',
    userId: 'usr-2',
    userName: 'Rajesh Naidu',
    userRole: 'rcp',
    affiliatedClubName: 'Royal Golf Club Bangalore',
    rcpMembershipNumber: 'RGC-5421',
    timestamp: '2026-05-20T16:45:00Z',
    rescheduleHistory: []
  },
  {
    id: 'res-405',
    referenceNumber: 'GHC-2026-1215',
    checkIn: d(8),
    checkOut: d(12),
    roomTypeId: 'deluxe',
    adults: 2,
    children: 0,
    extraPersons: 0,
    baseTariff: 16600, // 4 nights @ 4150
    taxes: 2988,
    extraCharges: 0,
    totalAmount: 19588,
    amountPaid: 19588,
    advancePercentage: 100,
    status: 'cancelled',
    paymentStatus: 'refunded',
    paymentMethod: 'credit_card',
    userId: 'usr-1',
    userName: 'Suresh Kumar',
    userRole: 'member',
    timestamp: '2026-05-22T11:20:00Z',
    rescheduleHistory: [],
    cancellationHistory: {
      cancelledAt: d(-1),
      cancellationCharge: 1000,
      refundAmount: 18588
    }
  }
];

export const INITIAL_TALLY_LOGS: TallySyncLog[] = [
  {
    id: 'tally-lc-1',
    timestamp: '2026-06-04T12:30:00Z',
    syncType: 'invoice',
    status: 'success',
    recordsSynced: 3,
    message: 'Invoices synced successfully with Tally ERP 9 Ledger',
    retryCount: 0
  },
  {
    id: 'tally-lc-2',
    timestamp: '2026-06-04T12:15:00Z',
    syncType: 'payment',
    status: 'success',
    recordsSynced: 2,
    message: 'Payment receipts posted to Bank Ledger (SBI Current A/C)',
    retryCount: 0
  },
  {
    id: 'tally-lc-3',
    timestamp: '2026-06-04T12:00:00Z',
    syncType: 'refund',
    status: 'success',
    recordsSynced: 1,
    message: 'Refund voucher RFD-2026-02 mapped to Member Accounts Payables',
    retryCount: 0
  },
  {
    id: 'tally-lc-4',
    timestamp: '2026-06-04T11:45:00Z',
    syncType: 'invoice',
    status: 'error',
    message: 'Error communicating with Tally ODBC Gateway. Re-queued in retry buffer.',
    recordsSynced: 0,
    retryCount: 2
  }
];

// Helper methods to read/write state easily with localized storage support
export const getStoredRooms = (): RoomTypeInfo[] => {
  const data = localStorage.getItem('GHC_ROOM_SETTINGS');
  if (data) return JSON.parse(data);
  localStorage.setItem('GHC_ROOM_SETTINGS', JSON.stringify(INITIAL_ROOM_SETTINGS));
  return INITIAL_ROOM_SETTINGS;
};

export const saveStoredRooms = (rooms: RoomTypeInfo[]) => {
  localStorage.setItem('GHC_ROOM_SETTINGS', JSON.stringify(rooms));
};

export const getStoredBookings = (): Booking[] => {
  const data = localStorage.getItem('GHC_BOOKINGS');
  if (data) return JSON.parse(data);
  localStorage.setItem('GHC_BOOKINGS', JSON.stringify(PRE_SEEDED_BOOKINGS));
  return PRE_SEEDED_BOOKINGS;
};

export const saveStoredBookings = (bookings: Booking[]) => {
  localStorage.setItem('GHC_BOOKINGS', JSON.stringify(bookings));
};

export const getStoredConfig = (): BookingConfig => {
  const data = localStorage.getItem('GHC_CONFIG');
  if (data) return JSON.parse(data);
  localStorage.setItem('GHC_CONFIG', JSON.stringify(INITIAL_CONFIG));
  return INITIAL_CONFIG;
};

export const saveStoredConfig = (config: BookingConfig) => {
  localStorage.setItem('GHC_CONFIG', JSON.stringify(config));
};

export const getStoredTallyLogs = (): TallySyncLog[] => {
  const data = localStorage.getItem('GHC_TALLY_LOGS');
  if (data) return JSON.parse(data);
  localStorage.setItem('GHC_TALLY_LOGS', JSON.stringify(INITIAL_TALLY_LOGS));
  return INITIAL_TALLY_LOGS;
};

export const saveStoredTallyLogs = (logs: TallySyncLog[]) => {
  localStorage.setItem('GHC_TALLY_LOGS', JSON.stringify(logs));
};

// Calculate Room Availability for a month
export const getAvailabilityTimeline = (bookings: Booking[], roomSettings: RoomTypeInfo[], year = 2026, month = 5): RoomAvailabilityStatus[] => {
  // June is month = 5 (0-based list)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const timeline: RoomAvailabilityStatus[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    roomSettings.forEach(room => {
      // Find bookings overlapping this date
      const activeBookingsOnDate = bookings.filter(b => {
        if (b.status === 'cancelled') return false;
        if (b.roomTypeId !== room.id) return false;
        return dateStr >= b.checkIn && dateStr < b.checkOut; // checkIn is inclusive, checkOut is exclusive (they depart on checkout day)
      });

      const occupied = activeBookingsOnDate.filter(b => b.status === 'occupied').length;
      const reserved = activeBookingsOnDate.filter(b => b.status === 'approved').length;
      const maintenance = 0; // standard 0 for mock initialization (can be flagged by admin)
      
      const available = room.maxRooms - (occupied + reserved + maintenance);

      timeline.push({
        date: dateStr,
        roomTypeId: room.id,
        occupied,
        reserved,
        maintenance,
        available: Math.max(0, available)
      });
    });
  }

  return timeline;
};
