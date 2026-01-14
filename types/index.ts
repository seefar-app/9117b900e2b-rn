export interface User {
  id: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  avatar: string;
  country: string;
  preferredLanguage: string;
  dateOfBirth?: string;
  passportNumber?: string;
  nationality?: string;
  createdAt: Date;
}

export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
}

export interface Flight {
  id: string;
  airline: string;
  airlineLogo: string;
  flightNumber: string;
  departureAirport: Airport;
  arrivalAirport: Airport;
  departureTime: string;
  arrivalTime: string;
  duration: number; // in minutes
  stops: number;
  stopLocations?: string[];
  aircraft: string;
  availableSeats: number;
  basePrice: number;
  totalPrice: number;
  cabinClass: 'economy' | 'premium_economy' | 'business' | 'first';
  amenities: string[];
  baggage: {
    cabin: string;
    checked: string;
  };
}

export interface Booking {
  id: string;
  userId: string;
  flight: Flight;
  status: BookingStatus;
  bookingReference: string;
  passengers: Passenger[];
  passengerCount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: Date;
  departureDate: string;
  eTicketUrl?: string;
  seatSelections: SeatSelection[];
}

export type BookingStatus = 
  | 'pending_payment'
  | 'confirmed'
  | 'ticket_issued'
  | 'checked_in'
  | 'completed'
  | 'cancelled'
  | 'refunded';

export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';

export type PaymentMethod = 'cib_card' | 'edahabia_card' | 'cash_on_delivery' | 'credit_card';

export interface Passenger {
  id: string;
  bookingId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  nationality: string;
  passportNumber: string;
  seatNumber?: string;
  baggage: BaggageOption;
  type: 'adult' | 'child' | 'infant';
}

export interface BaggageOption {
  cabin: number; // kg
  checked: number; // kg
  extraBaggage?: number; // kg
  price: number;
}

export interface SeatSelection {
  passengerId: string;
  seatNumber: string;
  seatType: 'window' | 'middle' | 'aisle';
  price: number;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  method: PaymentMethod;
  currency: string;
  status: PaymentStatus;
  transactionId?: string;
  timestamp: Date;
}

export interface SearchHistory {
  id: string;
  userId: string;
  from: Airport;
  to: Airport;
  departureDate: string;
  returnDate?: string;
  passengers: {
    adults: number;
    children: number;
    infants: number;
  };
  cabinClass: string;
  createdAt: Date;
}

export interface FlightSearchParams {
  from: Airport | null;
  to: Airport | null;
  departureDate: string;
  returnDate?: string;
  passengers: {
    adults: number;
    children: number;
    infants: number;
  };
  cabinClass: 'economy' | 'premium_economy' | 'business' | 'first';
  tripType: 'one_way' | 'round_trip';
}

export interface PriceBreakdown {
  baseFare: number;
  taxes: number;
  serviceFee: number;
  seatSelection: number;
  baggage: number;
  discount: number;
  total: number;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'booking_confirmed' | 'flight_reminder' | 'price_drop' | 'check_in_open' | 'gate_change';
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
  data?: Record<string, unknown>;
}