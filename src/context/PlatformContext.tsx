import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AppNotification,
  Booking,
  BookingStatus,
  Complaint,
  FarmerProfile,
  Language,
  PageRoute,
  ProviderProfile,
  Resource,
  ResourceCategory,
  Review,
  SharedRentalGroup,
  UserAccount,
  UserRole,
  VerificationRequest,
} from '../types';
import {
  AP_LOCATIONS,
  ASSETS,
  DEMO_BOOKINGS,
  DEMO_COMPLAINTS,
  DEMO_FARMER_PROFILE,
  DEMO_NOTIFICATIONS,
  DEMO_PROVIDER_PROFILES,
  DEMO_RESOURCES,
  DEMO_REVIEWS,
  DEMO_SHARED_GROUPS,
  DEMO_USERS,
  DEMO_VERIFICATION_REQUESTS,
} from '../data/demoData';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
  testConnection,
} from '../lib/firebase';

const STORAGE_KEY = 'agrisahay_demo_state_v1';
const ADMIN_EMAIL = 'kannikantiyashmitha@gmail.com';

interface DemoPersistState {
  currentUser: UserAccount | null;
  farmerProfile: FarmerProfile;
  providerProfiles: ProviderProfile[];
  resources: Resource[];
  bookings: Booking[];
  sharedGroups: SharedRentalGroup[];
  reviews: Review[];
  notifications: AppNotification[];
  complaints: Complaint[];
  verificationRequests: VerificationRequest[];
}

function loadInitialDemoState(): DemoPersistState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoPersistState>;
      return {
        currentUser: parsed.currentUser ?? null,
        farmerProfile: parsed.farmerProfile ?? DEMO_FARMER_PROFILE,
        providerProfiles: parsed.providerProfiles ?? DEMO_PROVIDER_PROFILES,
        resources: parsed.resources ?? DEMO_RESOURCES,
        bookings: parsed.bookings ?? DEMO_BOOKINGS,
        sharedGroups: parsed.sharedGroups ?? DEMO_SHARED_GROUPS,
        reviews: parsed.reviews ?? DEMO_REVIEWS,
        notifications: parsed.notifications ?? DEMO_NOTIFICATIONS,
        complaints: parsed.complaints ?? DEMO_COMPLAINTS,
        verificationRequests:
          parsed.verificationRequests ?? DEMO_VERIFICATION_REQUESTS,
      };
    }
  } catch {
    // ignore storage read error
  }
  return {
    currentUser: null,
    farmerProfile: DEMO_FARMER_PROFILE,
    providerProfiles: DEMO_PROVIDER_PROFILES,
    resources: DEMO_RESOURCES,
    bookings: DEMO_BOOKINGS,
    sharedGroups: DEMO_SHARED_GROUPS,
    reviews: DEMO_REVIEWS,
    notifications: DEMO_NOTIFICATIONS,
    complaints: DEMO_COMPLAINTS,
    verificationRequests: DEMO_VERIFICATION_REQUESTS,
  };
}

function toIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

interface PlatformContextValue {
  lang: Language;
  toggleLang: () => void;
  setLang: (lang: Language) => void;
  page: PageRoute;
  navigate: (page: PageRoute, resourceId?: string | null) => void;
  selectedResourceId: string | null;
  setSelectedResourceId: (id: string | null) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  firebaseConnected: boolean;
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  currentUser: UserAccount | null;
  farmerProfile: FarmerProfile;
  providerProfiles: ProviderProfile[];

  resources: Resource[];
  bookings: Booking[];
  sharedGroups: SharedRentalGroup[];
  reviews: Review[];
  notifications: AppNotification[];
  complaints: Complaint[];
  verificationRequests: VerificationRequest[];

  loginWithGoogle: (
    role: 'farmer' | 'provider',
    profileInput?: Partial<FarmerProfile & ProviderProfile>
  ) => Promise<void>;
  loginDemo: (
    role: UserRole,
    customProfile?: Partial<FarmerProfile & ProviderProfile>
  ) => void;
  logout: () => Promise<void>;

  saveFarmerProfile: (input: Omit<FarmerProfile, 'uid' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  saveProviderProfile: (input: Omit<ProviderProfile, 'uid' | 'verificationStatus' | 'ratingAvg' | 'reviewCount' | 'createdAt' | 'updatedAt'>) => Promise<void>;

  createBooking: (input: {
    resource: Resource;
    date: string;
    timeSlot: string;
    quantity: number;
    unitLabel: string;
    estimatedCostInr: number;
    pickupLocation?: string;
    destinationLocation?: string;
    distanceKm?: number;
    cropType?: string;
    notes?: string;
  }) => Promise<Booking>;
  updateBookingStatus: (bookingId: string, nextStatus: BookingStatus) => Promise<void>;

  addResourceListing: (input: {
    category: ResourceCategory;
    subType: string;
    title: string;
    titleTe: string;
    description: string;
    descriptionTe: string;
    district: string;
    village: string;
    pricingUnit: Resource['pricingUnit'];
    priceInr: number;
    capacityLabel: string;
    availableFrom: string;
    availableTo: string;
    imageUrl?: string;
    storageTemp?: string;
    availableSpaceTonnes?: number;
    totalSpaceTonnes?: number;
  }) => Promise<Resource>;

  adminApproveResource: (resourceId: string, decision: 'approved' | 'rejected') => Promise<void>;
  adminVerifyProvider: (requestId: string, providerId: string, decision: 'approved' | 'rejected') => Promise<void>;

  joinSharedGroup: (groupId: string, acres: number) => Promise<void>;
  respondSharedProposal: (groupId: string, decision: 'accepted' | 'rejected', selectedResourceId?: string) => Promise<void>;
  createSharedGroup: (input: {
    district: string;
    village: string;
    machineryType: string;
    targetDate: string;
    timeSlot: string;
    acres: number;
  }) => Promise<void>;

  submitReview: (input: {
    booking: Booking;
    rating: number;
    comment: string;
  }) => Promise<void>;

  submitComplaint: (input: {
    category: Complaint['category'];
    description: string;
    bookingId?: string;
    targetResourceId?: string;
  }) => Promise<void>;
  adminUpdateComplaint: (
    complaintId: string,
    status: Complaint['status'],
    adminNote: string
  ) => Promise<void>;

  markNotificationRead: (id: string) => Promise<void>;
  resetDemoWorkspace: () => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [demoState, setDemoState] = useState<DemoPersistState>(loadInitialDemoState);
  const [lang, setLangState] = useState<Language>('en');
  const [page, setPage] = useState<PageRoute>('landing');
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [firebaseConnected, setFirebaseConnected] = useState<boolean>(false);
  const [authReady, setAuthReady] = useState<boolean>(!isFirebaseConfigured);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [liveUser, setLiveUser] = useState<UserAccount | null>(null);
  const [liveFarmerProfile, setLiveFarmerProfile] = useState<FarmerProfile | null>(null);

  const [liveResources, setLiveResources] = useState<Resource[]>([]);
  const [liveBookings, setLiveBookings] = useState<Booking[]>([]);
  const [liveSharedGroups, setLiveSharedGroups] = useState<SharedRentalGroup[]>([]);
  const [liveReviews, setLiveReviews] = useState<Review[]>([]);
  const [liveNotifications, setLiveNotifications] = useState<AppNotification[]>([]);
  const [liveComplaints, setLiveComplaints] = useState<Complaint[]>([]);
  const [liveVerificationRequests, setLiveVerificationRequests] = useState<VerificationRequest[]>([]);

  // Persist demo state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demoState));
    } catch {
      // ignore quota error
    }
  }, [demoState]);

  // Startup connection check
  useEffect(() => {
    testConnection().then((ok) => setFirebaseConnected(ok));
  }, []);

  // Auth listener
  useEffect(() => {
    if (!auth || !db) {
      setAuthReady(true);
      return;
    }
    const firestore = db;

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser) {
        setLiveUser(null);
        setLiveFarmerProfile(null);
        setLiveBookings([]);
        setLiveNotifications([]);
        setAuthReady(true);
        return;
      }

      try {
        const userRef = doc(firestore, 'users', fbUser.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data();
          const account: UserAccount = {
            uid: data.uid,
            displayName: data.displayName,
            email: data.email,
            role: data.email === ADMIN_EMAIL ? 'admin' : data.role,
            preferredLang: data.preferredLang || 'en',
            isDemo: false,
            createdAt: toIso(data.createdAt),
            updatedAt: toIso(data.updatedAt),
          };
          setLiveUser(account);
        } else {
          const defaultRole: UserRole = fbUser.email === ADMIN_EMAIL ? 'admin' : 'farmer';
          const newAccount = {
            uid: fbUser.uid,
            displayName: fbUser.displayName || 'Agrisahay Member',
            email: fbUser.email || '',
            role: defaultRole,
            preferredLang: 'en' as Language,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newAccount);
          setLiveUser({
            uid: fbUser.uid,
            displayName: newAccount.displayName,
            email: newAccount.email,
            role: defaultRole,
            preferredLang: 'en',
            isDemo: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }

        const fSnap = await getDoc(doc(firestore, 'farmerProfiles', fbUser.uid));
        if (fSnap.exists()) {
          const fd = fSnap.data();
          setLiveFarmerProfile({
            uid: fd.uid,
            fullName: fd.fullName,
            phone: fd.phone,
            village: fd.village,
            district: fd.district,
            landAreaAcres: fd.landAreaAcres,
            primaryCrop: fd.primaryCrop,
            createdAt: toIso(fd.createdAt),
            updatedAt: toIso(fd.updatedAt),
          });
        }
      } catch (err) {
        console.warn('Profile hydration warning:', err);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  // Public approved resources + reviews listener (when Firebase configured)
  useEffect(() => {
    if (!db) return;

    const approvedQ = query(
      collection(db, 'resources'),
      where('approvalStatus', '==', 'approved')
    );
    const unsubRes = onSnapshot(
      approvedQ,
      (snap) => {
        const items: Resource[] = snap.docs.map((d) => {
          const x = d.data();
          return {
            ...x,
            id: d.id,
            createdAt: toIso(x.createdAt),
            updatedAt: toIso(x.updatedAt),
          } as Resource;
        });
        setLiveResources(items);
      },
      (err) => {
        console.warn('Approved resources listener:', err);
      }
    );

    const revQ = query(collection(db, 'reviews'), where('rating', '>=', 1));
    const unsubRev = onSnapshot(
      revQ,
      (snap) => {
        const items: Review[] = snap.docs.map((d) => {
          const x = d.data();
          return {
            ...x,
            id: d.id,
            createdAt: toIso(x.createdAt),
          } as Review;
        });
        setLiveReviews(items);
      },
      (err) => {
        console.warn('Reviews listener:', err);
      }
    );

    return () => {
      unsubRes();
      unsubRev();
    };
  }, []);

  // Authenticated user Firestore listeners
  useEffect(() => {
    if (!db || !authReady || !firebaseUser || !liveUser) return;

    const unsubs: (() => void)[] = [];

    // Bookings query obeying strict rule boundaries
    const bookingsQuery =
      liveUser.role === 'admin'
        ? query(collection(db, 'bookings'))
        : liveUser.role === 'provider'
          ? query(collection(db, 'bookings'), where('providerId', '==', firebaseUser.uid))
          : query(collection(db, 'bookings'), where('farmerId', '==', firebaseUser.uid));

    unsubs.push(
      onSnapshot(
        bookingsQuery,
        (snap) => {
          setLiveBookings(
            snap.docs.map((d) => {
              const x = d.data();
              return {
                ...x,
                id: d.id,
                createdAt: toIso(x.createdAt),
                updatedAt: toIso(x.updatedAt),
              } as Booking;
            })
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'bookings')
      )
    );

    // Notifications query
    const notifQ = query(
      collection(db, 'notifications'),
      where('userId', '==', firebaseUser.uid)
    );
    unsubs.push(
      onSnapshot(
        notifQ,
        (snap) => {
          setLiveNotifications(
            snap.docs.map((d) => {
              const x = d.data();
              return {
                ...x,
                id: d.id,
                createdAt: toIso(x.createdAt),
              } as AppNotification;
            })
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
      )
    );

    // Shared rental groups (Open, Proposed, Confirmed)
    const sharedQ = query(
      collection(db, 'sharedRentalGroups'),
      where('status', 'in', ['Open', 'Proposed', 'Confirmed'])
    );
    unsubs.push(
      onSnapshot(
        sharedQ,
        (snap) => {
          setLiveSharedGroups(
            snap.docs.map((d) => {
              const x = d.data();
              return {
                ...x,
                id: d.id,
                participants: [],
                isDemo: false,
                createdAt: toIso(x.createdAt),
                updatedAt: toIso(x.updatedAt),
              } as unknown as SharedRentalGroup;
            })
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'sharedRentalGroups')
      )
    );

    // Complaints
    const cmpQ =
      liveUser.role === 'admin'
        ? query(collection(db, 'complaints'))
        : query(collection(db, 'complaints'), where('reporterId', '==', firebaseUser.uid));
    unsubs.push(
      onSnapshot(
        cmpQ,
        (snap) => {
          setLiveComplaints(
            snap.docs.map((d) => {
              const x = d.data();
              return {
                ...x,
                id: d.id,
                createdAt: toIso(x.createdAt),
                updatedAt: toIso(x.updatedAt),
              } as Complaint;
            })
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'complaints')
      )
    );

    // Verification requests
    const verQ =
      liveUser.role === 'admin'
        ? query(collection(db, 'verificationRequests'))
        : query(
            collection(db, 'verificationRequests'),
            where('providerId', '==', firebaseUser.uid)
          );
    unsubs.push(
      onSnapshot(
        verQ,
        (snap) => {
          setLiveVerificationRequests(
            snap.docs.map((d) => {
              const x = d.data();
              return {
                ...x,
                id: d.id,
                createdAt: toIso(x.createdAt),
                updatedAt: toIso(x.updatedAt),
              } as VerificationRequest;
            })
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'verificationRequests')
      )
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, firebaseUser, liveUser]);

  const activeUser = liveUser || demoState.currentUser;
  const activeFarmerProfile = liveFarmerProfile || demoState.farmerProfile;

  // Merge live Firestore data + Demo Data
  const mergedResources = [...liveResources, ...demoState.resources];
  const mergedBookings = [...liveBookings, ...demoState.bookings];
  const mergedSharedGroups = [...liveSharedGroups, ...demoState.sharedGroups];
  const mergedReviews = [...liveReviews, ...demoState.reviews];
  const mergedNotifications = [...liveNotifications, ...demoState.notifications];
  const mergedComplaints = [...liveComplaints, ...demoState.complaints];
  const mergedVerificationRequests = [
    ...liveVerificationRequests,
    ...demoState.verificationRequests,
  ];

  const toggleLang = () => {
    setLangState((prev) => (prev === 'en' ? 'te' : 'en'));
  };

  const setLang = (next: Language) => setLangState(next);

  const navigate = (nextPage: PageRoute, resourceId?: string | null) => {
    if (resourceId !== undefined) {
      setSelectedResourceId(resourceId);
    }
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginWithGoogle = async (
    role: 'farmer' | 'provider',
    profileInput?: Partial<FarmerProfile & ProviderProfile>
  ) => {
    if (!auth || !db) {
      throw new Error('Firebase is not configured. Please use Demo Mode.');
    }
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    const fbUser = cred.user;
    const assignedRole: UserRole =
      fbUser.email === ADMIN_EMAIL ? 'admin' : role;

    try {
      const userRef = doc(db, 'users', fbUser.uid);
      const existingSnap = await getDoc(userRef);
      if (!existingSnap.exists()) {
        await setDoc(userRef, {
          uid: fbUser.uid,
          displayName:
            profileInput?.fullName ||
            profileInput?.businessName ||
            fbUser.displayName ||
            'Agrisahay Member',
          email: fbUser.email || '',
          role: assignedRole,
          preferredLang: lang,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      if (role === 'farmer' && profileInput?.village && profileInput?.district) {
        await setDoc(doc(db, 'farmerProfiles', fbUser.uid), {
          uid: fbUser.uid,
          fullName: profileInput.fullName || fbUser.displayName || 'Farmer',
          phone: profileInput.phone || '+91 98480 00000',
          village: profileInput.village,
          district: profileInput.district,
          landAreaAcres: Number(profileInput.landAreaAcres) || 2,
          primaryCrop: profileInput.primaryCrop || 'Paddy',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      if (role === 'provider' && profileInput?.businessName) {
        await setDoc(doc(db, 'providerProfiles', fbUser.uid), {
          uid: fbUser.uid,
          businessName: profileInput.businessName,
          ownerName: profileInput.ownerName || fbUser.displayName || 'Provider',
          phone: profileInput.phone || '+91 98490 00000',
          address: profileInput.address || `${profileInput.village || ''}, ${profileInput.district || ''}`,
          village: profileInput.village || 'Vijayawada',
          district: profileInput.district || 'Vijayawada',
          identityDocType: profileInput.identityDocType || 'Aadhaar',
          identityNumberMasked: profileInput.identityNumberMasked || 'XXXX-XXXX-0000',
          verificationStatus: 'pending',
          ratingAvg: 0,
          reviewCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const verId = makeId('ver');
        await setDoc(doc(db, 'verificationRequests', verId), {
          id: verId,
          providerId: fbUser.uid,
          businessName: profileInput.businessName,
          ownerName: profileInput.ownerName || fbUser.displayName || 'Provider',
          phone: profileInput.phone || '+91 98490 00000',
          district: profileInput.district || 'Vijayawada',
          documentType: profileInput.identityDocType || 'Aadhaar',
          documentMasked: profileInput.identityNumberMasked || 'XXXX-XXXX-0000',
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      // Clear demo user if live Google login succeeds
      setDemoState((prev) => ({ ...prev, currentUser: null }));
      navigate(
        assignedRole === 'admin'
          ? 'admin-dashboard'
          : assignedRole === 'provider'
            ? 'provider-dashboard'
            : 'farmer-dashboard'
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'users');
    }
  };

  const loginDemo = (
    role: UserRole,
    customProfile?: Partial<FarmerProfile & ProviderProfile>
  ) => {
    const baseUser = { ...DEMO_USERS[role] };
    if (customProfile?.fullName) baseUser.displayName = customProfile.fullName;
    if (customProfile?.businessName) baseUser.displayName = customProfile.businessName;

    setDemoState((prev) => {
      let nextFarmer = prev.farmerProfile;
      let nextProviders = prev.providerProfiles;
      let nextVerifications = prev.verificationRequests;

      if (role === 'farmer' && customProfile?.fullName) {
        nextFarmer = {
          ...prev.farmerProfile,
          fullName: customProfile.fullName,
          phone: customProfile.phone || prev.farmerProfile.phone,
          village: customProfile.village || prev.farmerProfile.village,
          district: customProfile.district || prev.farmerProfile.district,
          landAreaAcres: Number(customProfile.landAreaAcres) || prev.farmerProfile.landAreaAcres,
          primaryCrop: customProfile.primaryCrop || prev.farmerProfile.primaryCrop,
          updatedAt: new Date().toISOString(),
        };
      }

      if (role === 'provider' && customProfile?.businessName) {
        const newProvider: ProviderProfile = {
          uid: DEMO_USERS.provider.uid,
          businessName: customProfile.businessName,
          ownerName: customProfile.ownerName || customProfile.businessName,
          phone: customProfile.phone || '+91 98490 33445',
          address: customProfile.address || 'Main Road',
          village: customProfile.village || 'Tenali',
          district: customProfile.district || 'Tenali',
          identityDocType: customProfile.identityDocType || 'Aadhaar',
          identityNumberMasked: customProfile.identityNumberMasked || 'XXXX-XXXX-1234',
          verificationStatus: 'pending',
          ratingAvg: 4.5,
          reviewCount: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        nextProviders = [
          newProvider,
          ...prev.providerProfiles.filter((p) => p.uid !== newProvider.uid),
        ];
        nextVerifications = [
          {
            id: makeId('ver'),
            providerId: newProvider.uid,
            businessName: newProvider.businessName,
            ownerName: newProvider.ownerName,
            phone: newProvider.phone,
            district: newProvider.district,
            documentType: newProvider.identityDocType,
            documentMasked: newProvider.identityNumberMasked,
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          ...prev.verificationRequests,
        ];
      }

      return {
        ...prev,
        currentUser: baseUser,
        farmerProfile: nextFarmer,
        providerProfiles: nextProviders,
        verificationRequests: nextVerifications,
      };
    });

    navigate(
      role === 'admin'
        ? 'admin-dashboard'
        : role === 'provider'
          ? 'provider-dashboard'
          : 'farmer-dashboard'
    );
  };

  const logout = async () => {
    if (auth && firebaseUser) {
      await signOut(auth);
    }
    setLiveUser(null);
    setLiveFarmerProfile(null);
    setDemoState((prev) => ({ ...prev, currentUser: null }));
    navigate('landing');
  };

  const saveFarmerProfile = async (
    input: Omit<FarmerProfile, 'uid' | 'createdAt' | 'updatedAt'>
  ) => {
    const uid = activeUser?.uid || DEMO_USERS.farmer.uid;
    if (liveUser && db && !liveUser.isDemo) {
      try {
        await setDoc(
          doc(db, 'farmerProfiles', uid),
          {
            uid,
            ...input,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        setLiveFarmerProfile({
          uid,
          ...input,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `farmerProfiles/${uid}`);
      }
      return;
    }

    setDemoState((prev) => ({
      ...prev,
      farmerProfile: {
        ...prev.farmerProfile,
        ...input,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const saveProviderProfile = async (
    input: Omit<
      ProviderProfile,
      'uid' | 'verificationStatus' | 'ratingAvg' | 'reviewCount' | 'createdAt' | 'updatedAt'
    >
  ) => {
    const uid = activeUser?.uid || DEMO_USERS.provider.uid;
    if (liveUser && db && !liveUser.isDemo) {
      try {
        const ref = doc(db, 'providerProfiles', uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, {
            businessName: input.businessName,
            ownerName: input.ownerName,
            phone: input.phone,
            address: input.address,
            village: input.village,
            district: input.district,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            uid,
            ...input,
            verificationStatus: 'pending',
            ratingAvg: 0,
            reviewCount: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `providerProfiles/${uid}`);
      }
      return;
    }

    setDemoState((prev) => ({
      ...prev,
      providerProfiles: prev.providerProfiles.map((p) =>
        p.uid === uid
          ? { ...p, ...input, updatedAt: new Date().toISOString() }
          : p
      ),
    }));
  };

  const createBooking: PlatformContextValue['createBooking'] = async (input) => {
    const id = makeId('bkg');
    const nowIso = new Date().toISOString();
    const farmerId = activeUser?.uid || DEMO_USERS.farmer.uid;
    const farmerName =
      activeUser?.displayName || activeFarmerProfile.fullName;
    const farmerVillage = `${activeFarmerProfile.village}, ${activeFarmerProfile.district}`;
    const isLiveBooking = Boolean(liveUser && db && !liveUser.isDemo && !input.resource.isDemo);

    const newBooking: Booking = {
      id,
      resourceId: input.resource.id,
      resourceTitle: input.resource.title,
      category: input.resource.category,
      farmerId,
      farmerName,
      farmerVillage,
      providerId: input.resource.providerId,
      providerName: input.resource.providerName,
      date: input.date,
      timeSlot: input.timeSlot,
      quantity: input.quantity,
      unitLabel: input.unitLabel,
      pickupLocation: input.pickupLocation,
      destinationLocation: input.destinationLocation,
      distanceKm: input.distanceKm,
      cropType: input.cropType,
      estimatedCostInr: input.estimatedCostInr,
      notes: input.notes,
      status: 'Pending',
      isDemo: !isLiveBooking,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (isLiveBooking && db) {
      try {
        const firestorePayload: Record<string, unknown> = {
          id,
          resourceId: input.resource.id,
          resourceTitle: input.resource.title.slice(0, 140),
          category: input.resource.category,
          farmerId,
          farmerName: farmerName.slice(0, 100),
          farmerVillage: farmerVillage.slice(0, 80),
          providerId: input.resource.providerId,
          providerName: input.resource.providerName.slice(0, 120),
          date: input.date,
          timeSlot: input.timeSlot,
          quantity: Number(input.quantity),
          unitLabel: input.unitLabel.slice(0, 32),
          estimatedCostInr: Number(input.estimatedCostInr),
          status: 'Pending',
          isDemo: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (input.pickupLocation) firestorePayload.pickupLocation = input.pickupLocation.slice(0, 120);
        if (input.destinationLocation) firestorePayload.destinationLocation = input.destinationLocation.slice(0, 120);
        if (typeof input.distanceKm === 'number') firestorePayload.distanceKm = input.distanceKm;
        if (input.cropType) firestorePayload.cropType = input.cropType.slice(0, 60);
        if (input.notes) firestorePayload.notes = input.notes.slice(0, 500);

        await setDoc(doc(db, 'bookings', id), firestorePayload);

        const notifId = makeId('ntf');
        await setDoc(doc(db, 'notifications', notifId), {
          id: notifId,
          userId: input.resource.providerId,
          title: 'New Booking Request Received',
          titleTe: 'కొత్త బుకింగ్ అభ్యర్థన వచ్చింది',
          message: `${farmerName} requested ${input.resource.title} for ${input.date}.`,
          messageTe: `${farmerName} ${input.date} కోసం ${input.resource.titleTe} బుక్ చేశారు.`,
          type: 'booking',
          read: false,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `bookings/${id}`);
      }
      return newBooking;
    }

    const notif: AppNotification = {
      id: makeId('ntf'),
      userId: farmerId,
      title: 'Demo Booking Submitted',
      titleTe: 'డెమో బుకింగ్ పంపబడింది',
      message: `Your request for ${input.resource.title} on ${input.date} is Pending provider response.`,
      messageTe: `${input.date} తేదీన ${input.resource.titleTe} కోసం మీ అభ్యర్థన పెండింగ్‌లో ఉంది.`,
      type: 'booking',
      read: false,
      createdAt: nowIso,
    };

    setDemoState((prev) => ({
      ...prev,
      bookings: [newBooking, ...prev.bookings],
      notifications: [notif, ...prev.notifications],
    }));

    return newBooking;
  };

  const updateBookingStatus = async (bookingId: string, nextStatus: BookingStatus) => {
    const target = mergedBookings.find((b) => b.id === bookingId);
    if (!target) return;

    if (!target.isDemo && db && liveUser) {
      try {
        await updateDoc(doc(db, 'bookings', bookingId), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `bookings/${bookingId}`);
      }
      return;
    }

    const nowIso = new Date().toISOString();
    const notif: AppNotification = {
      id: makeId('ntf'),
      userId: target.farmerId,
      title: `Booking ${nextStatus}: ${target.resourceTitle}`,
      titleTe: `బుకింగ్ స్థితి: ${nextStatus}`,
      message: `${target.providerName} updated booking #${target.id.slice(-5)} to ${nextStatus}.`,
      messageTe: `${target.providerName} మీ బుకింగ్ స్థితిని ${nextStatus} కు మార్చారు.`,
      type: 'booking',
      read: false,
      createdAt: nowIso,
    };

    setDemoState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, status: nextStatus, updatedAt: nowIso } : b
      ),
      notifications: [notif, ...prev.notifications],
    }));
  };

  const addResourceListing: PlatformContextValue['addResourceListing'] = async (input) => {
    const id = makeId('res');
    const nowIso = new Date().toISOString();
    const providerId = activeUser?.uid || DEMO_USERS.provider.uid;
    const providerName = activeUser?.displayName || 'Srinivasa Agro Machinery Hub';
    const loc = AP_LOCATIONS[input.district] || AP_LOCATIONS.Vijayawada;
    const defaultImg = ASSETS[input.category];

    const newRes: Resource = {
      id,
      providerId,
      providerName,
      providerVerified: false,
      category: input.category,
      subType: input.subType,
      title: input.title,
      titleTe: input.titleTe || input.title,
      description: input.description,
      descriptionTe: input.descriptionTe || input.description,
      district: input.district,
      village: input.village,
      lat: loc.lat + (Math.random() - 0.5) * 0.03,
      lng: loc.lng + (Math.random() - 0.5) * 0.03,
      pricingUnit: input.pricingUnit,
      priceInr: Number(input.priceInr),
      capacityLabel: input.capacityLabel,
      imageUrl: input.imageUrl || defaultImg,
      approvalStatus: 'pending',
      availableFrom: input.availableFrom,
      availableTo: input.availableTo,
      isDemo: !liveUser || Boolean(liveUser.isDemo),
      ratingAvg: 0,
      reviewCount: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
      storageTemp: input.storageTemp,
      availableSpaceTonnes: input.availableSpaceTonnes,
      totalSpaceTonnes: input.totalSpaceTonnes,
    };

    if (liveUser && !liveUser.isDemo && db) {
      try {
        await setDoc(doc(db, 'resources', id), {
          id,
          providerId,
          providerName: providerName.slice(0, 120),
          providerVerified: false,
          category: input.category,
          subType: input.subType.slice(0, 60),
          title: input.title.slice(0, 140),
          titleTe: (input.titleTe || input.title).slice(0, 180),
          description: input.description.slice(0, 1000),
          descriptionTe: (input.descriptionTe || input.description).slice(0, 1200),
          district: input.district.slice(0, 80),
          village: input.village.slice(0, 80),
          lat: newRes.lat,
          lng: newRes.lng,
          pricingUnit: input.pricingUnit,
          priceInr: Number(input.priceInr),
          capacityLabel: input.capacityLabel.slice(0, 100),
          imageUrl: (input.imageUrl || defaultImg).slice(0, 500),
          approvalStatus: 'pending',
          availableFrom: input.availableFrom,
          availableTo: input.availableTo,
          isDemo: false,
          ratingAvg: 0,
          reviewCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `resources/${id}`);
      }
      return newRes;
    }

    setDemoState((prev) => ({
      ...prev,
      resources: [newRes, ...prev.resources],
    }));
    return newRes;
  };

  const adminApproveResource = async (
    resourceId: string,
    decision: 'approved' | 'rejected'
  ) => {
    const target = mergedResources.find((r) => r.id === resourceId);
    if (target && !target.isDemo && db && liveUser?.role === 'admin') {
      try {
        await updateDoc(doc(db, 'resources', resourceId), {
          approvalStatus: decision,
          providerVerified: decision === 'approved',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `resources/${resourceId}`);
      }
      return;
    }

    setDemoState((prev) => ({
      ...prev,
      resources: prev.resources.map((r) =>
        r.id === resourceId
          ? {
              ...r,
              approvalStatus: decision,
              providerVerified: decision === 'approved' ? true : r.providerVerified,
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
    }));
  };

  const adminVerifyProvider = async (
    requestId: string,
    providerId: string,
    decision: 'approved' | 'rejected'
  ) => {
    const target = mergedVerificationRequests.find((v) => v.id === requestId);
    const isLive = Boolean(
      liveUser?.role === 'admin' && db && target && liveVerificationRequests.some((v) => v.id === requestId)
    );

    if (isLive && db) {
      try {
        await updateDoc(doc(db, 'verificationRequests', requestId), {
          status: decision,
          reviewedBy: liveUser?.uid,
          updatedAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'providerProfiles', providerId), {
          verificationStatus: decision === 'approved' ? 'verified' : 'rejected',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `verificationRequests/${requestId}`);
      }
      return;
    }

    const nowIso = new Date().toISOString();
    setDemoState((prev) => ({
      ...prev,
      verificationRequests: prev.verificationRequests.map((v) =>
        v.id === requestId ? { ...v, status: decision, updatedAt: nowIso } : v
      ),
      providerProfiles: prev.providerProfiles.map((p) =>
        p.uid === providerId
          ? {
              ...p,
              verificationStatus: decision === 'approved' ? 'verified' : 'rejected',
              updatedAt: nowIso,
            }
          : p
      ),
      resources: prev.resources.map((r) =>
        r.providerId === providerId
          ? { ...r, providerVerified: decision === 'approved', updatedAt: nowIso }
          : r
      ),
    }));
  };

  const joinSharedGroup = async (groupId: string, acres: number) => {
    const farmerId = activeUser?.uid || DEMO_USERS.farmer.uid;
    const farmerName = activeUser?.displayName || activeFarmerProfile.fullName;
    const village = activeFarmerProfile.village;
    const group = mergedSharedGroups.find((g) => g.id === groupId);
    if (!group) return;

    const cleanAcres = Math.max(0.5, Number(acres) || 1);
    const nextTotalAcres = Number((group.totalAcres + cleanAcres).toFixed(2));
    // Bulk discount: 18% reduction when totalAcres >= 5
    const baseRatePerAcre = group.machineryType.toLowerCase().includes('harvester')
      ? 2100
      : 1100;
    const nextTotalInr = Math.round(nextTotalAcres * baseRatePerAcre);
    const nextCostPerAcre = Math.round(nextTotalInr / nextTotalAcres);
    const partId = makeId('part');
    const nowIso = new Date().toISOString();

    if (!group.isDemo && db && liveUser) {
      try {
        await setDoc(doc(db, 'sharedRentalGroups', groupId, 'participants', farmerId), {
          id: farmerId,
          groupId,
          farmerId,
          farmerName: farmerName.slice(0, 100),
          village: village.slice(0, 80),
          acres: cleanAcres,
          shareInr: Math.round(cleanAcres * nextCostPerAcre),
          decision: 'accepted',
          joinedAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'sharedRentalGroups', groupId), {
          totalAcres: nextTotalAcres,
          estimatedTotalInr: nextTotalInr,
          costPerAcreInr: nextCostPerAcre,
          participantCount: group.participantCount + 1,
          status: 'Proposed',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `sharedRentalGroups/${groupId}`);
      }
      return;
    }

    setDemoState((prev) => ({
      ...prev,
      sharedGroups: prev.sharedGroups.map((g) => {
        if (g.id !== groupId) return g;
        const already = g.participants.some((p) => p.farmerId === farmerId);
        const updatedParts = already
          ? g.participants.map((p) =>
              p.farmerId === farmerId
                ? {
                    ...p,
                    acres: cleanAcres,
                    shareInr: Math.round(cleanAcres * nextCostPerAcre),
                    decision: 'accepted' as const,
                  }
                : { ...p, shareInr: Math.round(p.acres * nextCostPerAcre) }
            )
          : [
              ...g.participants.map((p) => ({
                ...p,
                shareInr: Math.round(p.acres * nextCostPerAcre),
              })),
              {
                id: partId,
                groupId,
                farmerId,
                farmerName,
                village,
                acres: cleanAcres,
                shareInr: Math.round(cleanAcres * nextCostPerAcre),
                decision: 'accepted' as const,
                joinedAt: nowIso,
              },
            ];
        const sumAcres = Number(
          updatedParts.reduce((acc, p) => acc + p.acres, 0).toFixed(2)
        );
        const totalInr = Math.round(sumAcres * baseRatePerAcre);
        return {
          ...g,
          totalAcres: sumAcres,
          estimatedTotalInr: totalInr,
          costPerAcreInr: Math.round(totalInr / sumAcres),
          participantCount: updatedParts.length,
          status: updatedParts.length >= 2 ? 'Proposed' : g.status,
          participants: updatedParts,
          updatedAt: nowIso,
        };
      }),
    }));
  };

  const respondSharedProposal = async (
    groupId: string,
    decision: 'accepted' | 'rejected',
    selectedResourceId?: string
  ) => {
    const farmerId = activeUser?.uid || DEMO_USERS.farmer.uid;
    const selectedRes = selectedResourceId
      ? mergedResources.find((r) => r.id === selectedResourceId)
      : undefined;
    const nowIso = new Date().toISOString();

    setDemoState((prev) => ({
      ...prev,
      sharedGroups: prev.sharedGroups.map((g) => {
        if (g.id !== groupId) return g;
        const ratePerAcre = selectedRes
          ? selectedRes.perAcrePriceInr || selectedRes.priceInr
          : g.costPerAcreInr;
        const nextTotalInr = Math.round(g.totalAcres * ratePerAcre);
        const updatedParts = g.participants.map((p) =>
          p.farmerId === farmerId
            ? { ...p, decision, shareInr: Math.round(p.acres * ratePerAcre) }
            : { ...p, shareInr: Math.round(p.acres * ratePerAcre) }
        );
        const allAccepted = updatedParts.every((p) => p.decision === 'accepted');
        return {
          ...g,
          estimatedTotalInr: nextTotalInr,
          costPerAcreInr: Math.round(ratePerAcre),
          selectedResourceId: selectedRes?.id || g.selectedResourceId,
          selectedProviderName: selectedRes?.providerName || g.selectedProviderName,
          status:
            decision === 'accepted' && allAccepted
              ? 'Confirmed'
              : g.status,
          participants: updatedParts,
          updatedAt: nowIso,
        };
      }),
    }));
  };

  const createSharedGroup: PlatformContextValue['createSharedGroup'] = async (
    input
  ) => {
    const id = makeId('grp');
    const farmerId = activeUser?.uid || DEMO_USERS.farmer.uid;
    const farmerName = activeUser?.displayName || activeFarmerProfile.fullName;
    const nowIso = new Date().toISOString();
    const rate = input.machineryType.toLowerCase().includes('harvester')
      ? 2100
      : 1100;
    const acres = Math.max(0.5, Number(input.acres) || 2);
    const totalInr = Math.round(acres * rate);

    const newGroup: SharedRentalGroup = {
      id,
      creatorId: farmerId,
      district: input.district,
      village: input.village,
      machineryType: input.machineryType,
      targetDate: input.targetDate,
      timeSlot: input.timeSlot,
      totalAcres: acres,
      estimatedTotalInr: totalInr,
      costPerAcreInr: rate,
      status: 'Open',
      participantCount: 1,
      isDemo: !liveUser || Boolean(liveUser.isDemo),
      participants: [
        {
          id: makeId('part'),
          groupId: id,
          farmerId,
          farmerName,
          village: input.village,
          acres,
          shareInr: totalInr,
          decision: 'accepted',
          joinedAt: nowIso,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (liveUser && !liveUser.isDemo && db) {
      try {
        await setDoc(doc(db, 'sharedRentalGroups', id), {
          id,
          creatorId: farmerId,
          district: input.district,
          village: input.village,
          machineryType: input.machineryType,
          targetDate: input.targetDate,
          timeSlot: input.timeSlot,
          totalAcres: acres,
          estimatedTotalInr: totalInr,
          costPerAcreInr: rate,
          status: 'Open',
          participantCount: 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'sharedRentalGroups', id, 'participants', farmerId), {
          id: farmerId,
          groupId: id,
          farmerId,
          farmerName: farmerName.slice(0, 100),
          village: input.village.slice(0, 80),
          acres,
          shareInr: totalInr,
          decision: 'accepted',
          joinedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `sharedRentalGroups/${id}`);
      }
      return;
    }

    setDemoState((prev) => ({
      ...prev,
      sharedGroups: [newGroup, ...prev.sharedGroups],
    }));
  };

  const submitReview: PlatformContextValue['submitReview'] = async (input) => {
    if (input.booking.status !== 'Completed') {
      throw new Error('Reviews can only be submitted after booking completion.');
    }
    const id = makeId('rev');
    const farmerId = activeUser?.uid || DEMO_USERS.farmer.uid;
    const farmerName = activeUser?.displayName || activeFarmerProfile.fullName;
    const nowIso = new Date().toISOString();

    const newRev: Review = {
      id,
      bookingId: input.booking.id,
      resourceId: input.booking.resourceId,
      providerId: input.booking.providerId,
      farmerId,
      farmerName,
      rating: input.rating,
      comment: input.comment,
      createdAt: nowIso,
    };

    if (!input.booking.isDemo && liveUser && db) {
      try {
        await setDoc(doc(db, 'reviews', id), {
          ...newRev,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `reviews/${id}`);
      }
      return;
    }

    setDemoState((prev) => ({
      ...prev,
      reviews: [newRev, ...prev.reviews],
    }));
  };

  const submitComplaint: PlatformContextValue['submitComplaint'] = async (input) => {
    const id = makeId('cmp');
    const reporterId = activeUser?.uid || DEMO_USERS.farmer.uid;
    const reporterName = activeUser?.displayName || activeFarmerProfile.fullName;
    const nowIso = new Date().toISOString();

    const newCmp: Complaint = {
      id,
      reporterId,
      reporterName,
      category: input.category,
      description: input.description,
      bookingId: input.bookingId,
      targetResourceId: input.targetResourceId,
      status: 'Open',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (liveUser && !liveUser.isDemo && db) {
      try {
        const payload: Record<string, unknown> = {
          id,
          reporterId,
          reporterName: reporterName.slice(0, 100),
          category: input.category,
          description: input.description.slice(0, 800),
          status: 'Open',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (input.bookingId) payload.bookingId = input.bookingId.slice(0, 128);
        if (input.targetResourceId) payload.targetResourceId = input.targetResourceId.slice(0, 128);
        await setDoc(doc(db, 'complaints', id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `complaints/${id}`);
      }
      return;
    }

    setDemoState((prev) => ({
      ...prev,
      complaints: [newCmp, ...prev.complaints],
    }));
  };

  const adminUpdateComplaint = async (
    complaintId: string,
    status: Complaint['status'],
    adminNote: string
  ) => {
    const isLive = Boolean(
      liveUser?.role === 'admin' && db && liveComplaints.some((c) => c.id === complaintId)
    );
    if (isLive && db) {
      try {
        await updateDoc(doc(db, 'complaints', complaintId), {
          status,
          adminNote: adminNote.slice(0, 500),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `complaints/${complaintId}`);
      }
      return;
    }

    setDemoState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === complaintId
          ? { ...c, status, adminNote, updatedAt: new Date().toISOString() }
          : c
      ),
    }));
  };

  const markNotificationRead = async (id: string) => {
    if (liveUser && !liveUser.isDemo && db && liveNotifications.some((n) => n.id === id)) {
      try {
        await updateDoc(doc(db, 'notifications', id), { read: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `notifications/${id}`);
      }
      return;
    }
    setDemoState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  };

  const resetDemoWorkspace = () => {
    localStorage.removeItem(STORAGE_KEY);
    setDemoState(loadInitialDemoState());
  };

  return (
    <PlatformContext.Provider
      value={{
        lang,
        toggleLang,
        setLang,
        page,
        navigate,
        selectedResourceId,
        setSelectedResourceId,
        searchQuery,
        setSearchQuery,
        firebaseConnected,
        authReady,
        firebaseUser,
        currentUser: activeUser,
        farmerProfile: activeFarmerProfile,
        providerProfiles: demoState.providerProfiles,
        resources: mergedResources,
        bookings: mergedBookings,
        sharedGroups: mergedSharedGroups,
        reviews: mergedReviews,
        notifications: mergedNotifications,
        complaints: mergedComplaints,
        verificationRequests: mergedVerificationRequests,
        loginWithGoogle,
        loginDemo,
        logout,
        saveFarmerProfile,
        saveProviderProfile,
        createBooking,
        updateBookingStatus,
        addResourceListing,
        adminApproveResource,
        adminVerifyProvider,
        joinSharedGroup,
        respondSharedProposal,
        createSharedGroup,
        submitReview,
        submitComplaint,
        adminUpdateComplaint,
        markNotificationRead,
        resetDemoWorkspace,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
};

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
