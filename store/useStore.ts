import { create } from 'zustand';
import { Flight, Booking, FlightSearchParams, Airport, User, Passenger, SeatSelection, PriceBreakdown, PaymentMethod, Notification } from '@/types';
import { popularAirports } from '@/constants/Airports';

interface StoreState {
  // Search State
  searchParams: FlightSearchParams;
  searchResults: Flight[];
  isSearching: boolean;
  selectedFlight: Flight | null;
  
  // Booking State
  bookings: Booking[];
  activeBooking: Booking | null;
  currentBookingPassengers: Passenger[];
  currentBookingSeatSelections: SeatSelection[];
  selectedPaymentMethod: PaymentMethod | null;
  priceBreakdown: PriceBreakdown | null;
  
  // User State
  user: User | null;
  isAuthenticated: boolean;
  
  // Notifications
  notifications: Notification[];
  
  // Actions
  setSearchParams: (params: Partial<FlightSearchParams>) => void;
  searchFlights: () => Promise<void>;
  selectFlight: (flight: Flight | null) => void;
  createBooking: (flight: Flight, passengers: Passenger[]) => Promise<Booking>;
  updateBookingStatus: (id: string, status: Booking['status']) => void;
  addPassenger: (passenger: Passenger) => void;
  updatePassenger: (id: string, data: Partial<Passenger>) => void;
  removePassenger: (id: string) => void;
  selectSeat: (selection: SeatSelection) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  calculatePriceBreakdown: () => void;
  setUser: (user: User | null) => void;
  logout: () => void;
  markNotificationRead: (id: string) => void;
}

// Mock Airlines Data
const airlines = [
  { name: 'Air Algerie', logo: 'https://source.unsplash.com/featured/100x100/?airline,logo' },
  { name: 'Tassili Airlines', logo: 'https://source.unsplash.com/featured/100x100/?plane,logo' },
  { name: 'Air France', logo: 'https://source.unsplash.com/featured/100x100/?aviation,blue' },
  { name: 'Turkish Airlines', logo: 'https://source.unsplash.com/featured/100x100/?turkey,red' },
  { name: 'Emirates', logo: 'https://source.unsplash.com/featured/100x100/?emirates,gold' },
];

// Generate mock flights
const generateMockFlights = (from: Airport, to: Airport, date: string): Flight[] => {
  const flights: Flight[] = [];
  const baseHours = [6, 8, 10, 12, 14, 16, 18, 20];
  
  baseHours.forEach((hour, index) => {
    const airline = airlines[index % airlines.length];
    const duration = 120 + Math.floor(Math.random() * 180);
    const stops = index % 3 === 0 ? 1 : 0;
    const basePrice = 15000 + Math.floor(Math.random() * 25000);
    
    const departureTime = `${hour.toString().padStart(2, '0')}:${(Math.floor(Math.random() * 6) * 10).toString().padStart(2, '0')}`;
    const arrivalHour = hour + Math.floor(duration / 60);
    const arrivalMinute = (Math.floor(Math.random() * 6) * 10);
    const arrivalTime = `${(arrivalHour % 24).toString().padStart(2, '0')}:${arrivalMinute.toString().padStart(2, '0')}`;
    
    flights.push({
      id: `FL-${from.code}-${to.code}-${index + 1}`,
      airline: airline.name,
      airlineLogo: airline.logo,
      flightNumber: `${airline.name.substring(0, 2).toUpperCase()}${100 + index * 23}`,
      departureAirport: from,
      arrivalAirport: to,
      departureTime,
      arrivalTime,
      duration,
      stops,
      stopLocations: stops > 0 ? ['Istanbul (IST)'] : [],
      aircraft: ['Boeing 737-800', 'Airbus A320', 'Boeing 787', 'Airbus A330'][index % 4],
      availableSeats: 20 + Math.floor(Math.random() * 100),
      basePrice,
      totalPrice: basePrice + 2500,
      cabinClass: 'economy',
      amenities: ['WiFi', 'USB Power', 'Entertainment', 'Meals'].slice(0, 2 + (index % 3)),
      baggage: {
        cabin: '7 kg',
        checked: '23 kg',
      },
    });
  });
  
  return flights.sort((a, b) => a.totalPrice - b.totalPrice);
};

// Mock bookings
const mockBookings: Booking[] = [
  {
    id: 'BK-001',
    userId: 'user-1',
    flight: {
      id: 'FL-ALG-CDG-1',
      airline: 'Air France',
      airlineLogo: 'https://source.unsplash.com/featured/100x100/?aviation,blue',
      flightNumber: 'AF1234',
      departureAirport: popularAirports[0],
      arrivalAirport: popularAirports[3],
      departureTime: '08:30',
      arrivalTime: '11:45',
      duration: 135,
      stops: 0,
      aircraft: 'Airbus A320',
      availableSeats: 45,
      basePrice: 28500,
      totalPrice: 31000,
      cabinClass: 'economy',
      amenities: ['WiFi', 'Meals', 'Entertainment'],
      baggage: { cabin: '7 kg', checked: '23 kg' },
    },
    status: 'ticket_issued',
    bookingReference: 'VOLZ7X8K9M',
    passengers: [],
    passengerCount: 1,
    totalAmount: 31000,
    paymentMethod: 'cib_card',
    paymentStatus: 'completed',
    createdAt: new Date('2024-12-15'),
    departureDate: '2024-12-28',
    eTicketUrl: 'https://example.com/ticket.pdf',
    seatSelections: [],
  },
  {
    id: 'BK-002',
    userId: 'user-1',
    flight: {
      id: 'FL-ALG-IST-2',
      airline: 'Turkish Airlines',
      airlineLogo: 'https://source.unsplash.com/featured/100x100/?turkey,red',
      flightNumber: 'TK789',
      departureAirport: popularAirports[0],
      arrivalAirport: popularAirports[6],
      departureTime: '14:20',
      arrivalTime: '19:30',
      duration: 190,
      stops: 0,
      aircraft: 'Boeing 787',
      availableSeats: 120,
      basePrice: 22000,
      totalPrice: 24500,
      cabinClass: 'economy',
      amenities: ['WiFi', 'USB Power', 'Meals', 'Entertainment'],
      baggage: { cabin: '8 kg', checked: '30 kg' },
    },
    status: 'completed',
    bookingReference: 'VOLZABC123',
    passengers: [],
    passengerCount: 2,
    totalAmount: 49000,
    paymentMethod: 'edahabia_card',
    paymentStatus: 'completed',
    createdAt: new Date('2024-11-01'),
    departureDate: '2024-11-15',
    eTicketUrl: 'https://example.com/ticket2.pdf',
    seatSelections: [],
  },
];

// Mock notifications
const mockNotifications: Notification[] = [
  {
    id: 'notif-1',
    userId: 'user-1',
    type: 'booking_confirmed',
    title: 'Booking Confirmed!',
    message: 'Your flight to Paris has been confirmed. Reference: VOLZ7X8K9M',
    read: false,
    createdAt: new Date('2024-12-15T10:30:00'),
  },
  {
    id: 'notif-2',
    userId: 'user-1',
    type: 'check_in_open',
    title: 'Online Check-in Available',
    message: 'Check-in is now open for your Paris flight. Check in now to select your seat!',
    read: true,
    createdAt: new Date('2024-12-14T09:00:00'),
  },
  {
    id: 'notif-3',
    userId: 'user-1',
    type: 'price_drop',
    title: 'Price Drop Alert! 🎉',
    message: 'Flights to Dubai are now 20% cheaper. Book now from 18,500 DZD!',
    read: false,
    createdAt: new Date('2024-12-13T14:00:00'),
  },
];

export const useStore = create<StoreState>((set, get) => ({
  // Initial State
  searchParams: {
    from: null,
    to: null,
    departureDate: '',
    returnDate: undefined,
    passengers: { adults: 1, children: 0, infants: 0 },
    cabinClass: 'economy',
    tripType: 'one_way',
  },
  searchResults: [],
  isSearching: false,
  selectedFlight: null,
  bookings: mockBookings,
  activeBooking: null,
  currentBookingPassengers: [],
  currentBookingSeatSelections: [],
  selectedPaymentMethod: null,
  priceBreakdown: null,
  user: null,
  isAuthenticated: false,
  notifications: mockNotifications,
  
  // Actions
  setSearchParams: (params) =>
    set((state) => ({
      searchParams: { ...state.searchParams, ...params },
    })),
    
  searchFlights: async () => {
    const { searchParams } = get();
    if (!searchParams.from || !searchParams.to) return;
    
    set({ isSearching: true });
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    const flights = generateMockFlights(
      searchParams.from,
      searchParams.to,
      searchParams.departureDate
    );
    
    set({ searchResults: flights, isSearching: false });
  },
  
  selectFlight: (flight) => set({ selectedFlight: flight }),
  
  createBooking: async (flight, passengers) => {
    const { user } = get();
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    const booking: Booking = {
      id: `BK-${Date.now()}`,
      userId: user?.id || 'guest',
      flight,
      status: 'pending_payment',
      bookingReference: `VOLZ${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      passengers,
      passengerCount: passengers.length,
      totalAmount: flight.totalPrice * passengers.length,
      paymentMethod: 'cib_card',
      paymentStatus: 'pending',
      createdAt: new Date(),
      departureDate: get().searchParams.departureDate,
      seatSelections: get().currentBookingSeatSelections,
    };
    
    set((state) => ({
      bookings: [booking, ...state.bookings],
      activeBooking: booking,
    }));
    
    return booking;
  },
  
  updateBookingStatus: (id, status) =>
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === id ? { ...b, status } : b
      ),
    })),
    
  addPassenger: (passenger) =>
    set((state) => ({
      currentBookingPassengers: [...state.currentBookingPassengers, passenger],
    })),
    
  updatePassenger: (id, data) =>
    set((state) => ({
      currentBookingPassengers: state.currentBookingPassengers.map((p) =>
        p.id === id ? { ...p, ...data } : p
      ),
    })),
    
  removePassenger: (id) =>
    set((state) => ({
      currentBookingPassengers: state.currentBookingPassengers.filter(
        (p) => p.id !== id
      ),
    })),
    
  selectSeat: (selection) =>
    set((state) => ({
      currentBookingSeatSelections: [
        ...state.currentBookingSeatSelections.filter(
          (s) => s.passengerId !== selection.passengerId
        ),
        selection,
      ],
    })),
    
  setPaymentMethod: (method) => set({ selectedPaymentMethod: method }),
  
  calculatePriceBreakdown: () => {
    const { selectedFlight, currentBookingPassengers, currentBookingSeatSelections } = get();
    if (!selectedFlight) return;
    
    const passengerCount = currentBookingPassengers.length || 1;
    const baseFare = selectedFlight.basePrice * passengerCount;
    const taxes = Math.round(baseFare * 0.12);
    const serviceFee = 500 * passengerCount;
    const seatSelection = currentBookingSeatSelections.reduce((sum, s) => sum + s.price, 0);
    const baggage = currentBookingPassengers.reduce((sum, p) => sum + (p.baggage?.price || 0), 0);
    const discount = 0;
    
    set({
      priceBreakdown: {
        baseFare,
        taxes,
        serviceFee,
        seatSelection,
        baggage,
        discount,
        total: baseFare + taxes + serviceFee + seatSelection + baggage - discount,
      },
    });
  },
  
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  
  logout: () => set({ user: null, isAuthenticated: false }),
  
  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),
}));