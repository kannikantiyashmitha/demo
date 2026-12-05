export type Language = 'en' | 'te';

export type UserRole = 'farmer' | 'provider' | 'admin';

export type ResourceCategory = 'machinery' | 'labour' | 'storage' | 'transport';

export type PricingUnit = 'hour' | 'day' | 'acre' | 'month' | 'km';

export type BookingStatus =
  | 'Pending'
  | 'Accepted'
  | 'Rejected'
  | 'Confirmed'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export type VerificationStatus = 'pending' | 'verified' | 'rejected';

export type PageRoute =
  | 'landing'
  | 'auth-farmer'
  | 'auth-provider'
  | 'farmer-dashboard'
  | 'provider-dashboard'
  | 'admin-dashboard'
  | 'rental-machinery'
  | 'rental-labour'
  | 'rental-storage'
  | 'rental-transport'
  | 'resource-details'
  | 'shared-rental'
  | 'ai-recommend'
  | 'ai-planner'
  | 'bookings'
  | 'booking-history'
  | 'profile'
  | 'notifications'
  | 'reviews-complaints'
  | 'about-contact';

export interface UserAccount {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  preferredLang: Language;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FarmerProfile {
  uid: string;
  fullName: string;
  phone: string;
  village: string;
  district: string;
  landAreaAcres: number;
  primaryCrop: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProviderProfile {
  uid: string;
  businessName: string;
  ownerName: string;
  phone: string;
  address: string;
  village: string;
  district: string;
  identityDocType: 'Aadhaar' | 'PAN' | 'VoterID' | 'FPO_Cert';
  identityNumberMasked: string;
  verificationStatus: VerificationStatus;
  ratingAvg: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Resource {
  id: string;
  providerId: string;
  providerName: string;
  providerVerified: boolean;
  category: ResourceCategory;
  subType: string;
  title: string;
  titleTe: string;
  description: string;
  descriptionTe: string;
  district: string;
  village: string;
  lat: number;
  lng: number;
  pricingUnit: PricingUnit;
  priceInr: number;
  capacityLabel: string;
  imageUrl: string;
  approvalStatus: ApprovalStatus;
  availableFrom: string;
  availableTo: string;
  isDemo: boolean;
  ratingAvg: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
  // Extended display metadata
  storageTemp?: string;
  availableSpaceTonnes?: number;
  totalSpaceTonnes?: number;
  perAcrePriceInr?: number;
  perHourPriceInr?: number;
  perDayPriceInr?: number;
}

export interface ResourceAvailability {
  id: string;
  resourceId: string;
  providerId: string;
  date: string;
  slotStatus: 'available' | 'booked' | 'blocked';
  updatedAt: string;
}

export interface Booking {
  id: string;
  resourceId: string;
  resourceTitle: string;
  category: ResourceCategory;
  farmerId: string;
  farmerName: string;
  farmerVillage: string;
  providerId: string;
  providerName: string;
  date: string;
  timeSlot: string;
  quantity: number;
  unitLabel: string;
  pickupLocation?: string;
  destinationLocation?: string;
  distanceKm?: number;
  cropType?: string;
  estimatedCostInr: number;
  notes?: string;
  status: BookingStatus;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SharedRentalParticipant {
  id: string;
  groupId: string;
  farmerId: string;
  farmerName: string;
  village: string;
  acres: number;
  shareInr: number;
  decision: 'accepted' | 'pending' | 'rejected';
  joinedAt: string;
}

export interface SharedRentalGroup {
  id: string;
  creatorId: string;
  district: string;
  village: string;
  machineryType: string;
  targetDate: string;
  timeSlot: string;
  totalAcres: number;
  estimatedTotalInr: number;
  costPerAcreInr: number;
  selectedResourceId?: string;
  selectedProviderName?: string;
  status: 'Open' | 'Proposed' | 'Confirmed' | 'Completed' | 'Cancelled';
  participantCount: number;
  isDemo?: boolean;
  participants: SharedRentalParticipant[];
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  resourceId: string;
  providerId: string;
  farmerId: string;
  farmerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  titleTe: string;
  message: string;
  messageTe: string;
  type: 'booking' | 'shared' | 'verification' | 'complaint' | 'system';
  read: boolean;
  createdAt: string;
}

export interface Complaint {
  id: string;
  reporterId: string;
  reporterName: string;
  targetResourceId?: string;
  bookingId?: string;
  category: 'pricing' | 'equipment' | 'delay' | 'labour' | 'storage' | 'other';
  description: string;
  status: 'Open' | 'Investigating' | 'Resolved';
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VerificationRequest {
  id: string;
  providerId: string;
  businessName: string;
  ownerName: string;
  phone: string;
  district: string;
  documentType: 'Aadhaar' | 'PAN' | 'VoterID' | 'FPO_Cert';
  documentMasked: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  createdAt: string;
  updatedAt: string;
}
