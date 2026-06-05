/**
 * Types & Interfaces for Grand Heritage Club Room Reservation Portal
 * @license Apache-2.0
 */

export type RoomTypeId = string;

export interface RoomTypeInfo {
  id: RoomTypeId;
  name: string;
  description: string;
  occupancy: string;
  amenities: string[];
  tariff: number;
  maxRooms: number;
  availableRooms: number; // dynamically computed or managed
  taxRate: number; // e.g. 0.18 for 18%
  image: string;
  status: 'active' | 'inactive' | 'blocked';
}

export type BookingStatus = 'pending' | 'approved' | 'occupied' | 'cancelled' | 'checked_out';

export type PaymentStatus = 'pending' | 'completed' | 'refunded';

export type PaymentMethod = 'upi' | 'credit_card' | 'debit_card' | 'net_banking';

export type RoleType = 'member' | 'rcp' | 'admin' | 'public';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: RoleType;
  memberId?: string; // e.g., MHC-9923
  clubCardExpiry?: string;
  balance?: number; // e.g., credit balance or accounts due
  affiliatedClub?: string; // For RCP members
  rcpMembershipNumber?: string;
  verificationDetails?: string;
}

export interface GuestDetails {
  guestName: string;
  mobileNumber: string;
  govIdType: 'aadhaar' | 'passport' | 'driving_license' | 'pan';
  govIdNumber: string;
  idProofUploaded: boolean;
}

export interface RescheduleEvent {
  originalCheckIn: string;
  originalCheckOut: string;
  newCheckIn: string;
  newCheckOut: string;
  modifiedAt: string;
  differenceAmount: number;
}

export interface CancellationEvent {
  cancelledAt: string;
  cancellationCharge: number;
  refundAmount: number;
}

export interface Booking {
  id: string;
  referenceNumber: string;
  checkIn: string;
  checkOut: string;
  roomTypeId: RoomTypeId;
  adults: number;
  children: number;
  extraPersons: number;
  baseTariff: number;
  taxes: number;
  extraCharges: number;
  totalAmount: number;
  amountPaid: number;
  advancePercentage: number; // 25, 50, 100
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  guestDetails?: GuestDetails; // Undefined if self-stay
  userId: string;
  userName: string;
  userRole: RoleType;
  affiliatedClubName?: string; // For RCP
  rcpMembershipNumber?: string; // For RCP
  timestamp: string;
  rescheduleHistory: RescheduleEvent[];
  cancellationHistory?: CancellationEvent;
  mealPlan?: 'ep' | 'cp' | 'map' | 'ap';
  mealPlanCost?: number;
  diningOrders?: { itemName: string; itemPrice: number; quantity: number; orderedAt: string }[];
  foodCharges?: number;
  idProofFileName?: string;
}

export interface BookingConfig {
  maxStayDays: number; // Default 30
  advanceBookingDays: number; // Default 60
  advancePaymentPercentage: number; // Default 50% (can be 25, 50, 100)
  extraPersonCharge: number; // Default ₹1000
  taxRate: number; // Default 18% (0.18)
}

export interface TallySyncLog {
  id: string;
  timestamp: string;
  syncType: 'invoice' | 'payment' | 'refund';
  status: 'success' | 'error' | 'pending';
  recordsSynced: number;
  message: string;
  retryCount: number;
}

export interface RoomAvailabilityStatus {
  date: string; // YYYY-MM-DD
  roomTypeId: RoomTypeId;
  occupied: number;
  reserved: number;
  maintenance: number;
  available: number;
}
