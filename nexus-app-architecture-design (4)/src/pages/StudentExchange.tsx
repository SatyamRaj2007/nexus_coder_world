import { useState, useRef, useCallback, useEffect } from "react";
import {
  Search,
  ShoppingBag,
  MapPin,
  Car,
  X,
  Upload,
  ImageIcon,
  Phone,
  Mail,
  CheckCircle2,
  AlertTriangle,
  Eye,
  MessageCircle,
  Trash2,
  Camera,
  Tag,
  Calendar,
  Clock,
  Navigation,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/* ─── Types ──────────────────────────────────────────── */

interface LostFoundItem {
  id: number;
  title: string;
  description: string;
  location: string;
  category: string;
  status: "Lost" | "Found" | "Resolved";
  date: string;
  reporterName: string;
  reporterEmail: string;
  reporterPhone: string;
  imageUrl: string | null;
  resolvedBy?: string;
  resolvedDate?: string;
}

/* ─── Initial seed data ──────────────────────────────── */

const SEED_ITEMS: LostFoundItem[] = [
  {
    id: 1,
    title: "Blue Water Bottle",
    description:
      "Stainless steel blue Hydro Flask bottle with campus stickers. Left it somewhere around the 2nd floor reading area.",
    location: "Library 2nd Floor",
    category: "Accessories",
    status: "Lost",
    date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    reporterName: "Alex Johnson",
    reporterEmail: "alex.j@university.edu",
    reporterPhone: "+1 (555) 234-5678",
    imageUrl: null,
  },
  {
    id: 2,
    title: "AirPods Pro Case (White)",
    description:
      "Found a white AirPods Pro charging case on one of the cafeteria tables near the south exit. No name on it.",
    location: "Main Cafeteria",
    category: "Electronics",
    status: "Found",
    date: new Date(Date.now() - 86400000).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    reporterName: "Priya Sharma",
    reporterEmail: "priya.s@university.edu",
    reporterPhone: "+1 (555) 876-1234",
    imageUrl: null,
  },
  {
    id: 3,
    title: "Black Laptop Charger (Dell 65W)",
    description:
      "Lost my Dell 65W USB-C charger, was plugged in at the power strip next to Window Seat 5 in the CS lab.",
    location: "CS Lab Room 204",
    category: "Electronics",
    status: "Lost",
    date: new Date(Date.now() - 172800000).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    reporterName: "Rahul Mehta",
    reporterEmail: "rahul.m@university.edu",
    reporterPhone: "+1 (555) 345-9012",
    imageUrl: null,
  },
];

/* ─── Categories ─────────────────────────────────────── */
const CATEGORIES = [
  "Electronics",
  "Accessories",
  "Books & Notes",
  "Clothing",
  "Keys & ID Cards",
  "Others",
];

/* ═══════════════════════════════════════════════════════
   Main Component
   ═══════════════════════════════════════════════════════ */

interface MarketplaceItem {
  id: string;
  title: string;
  price: number;
  description: string;
  seller: string;
  category: string;
  image: string | null;
  createdAt: string;
  status: 'available' | 'sold';
  purchasedBy?: string;
  purchasedAt?: string;
}

interface Ride {
  id: string;
  from: string;
  to: string;
  date: string;
  time: string;
  seats: number;
  totalSeats: number;
  price: string;
  driver: string;
  passengers: string[];
}

export function StudentExchange({ isDarkMode }: { isDarkMode?: boolean }) {
  const [activeTab, setActiveTab] = useState("lost-found");

  /* ── State Management ─────────── */
  const [items, setItems] = useState<LostFoundItem[]>(() => {
    const saved = localStorage.getItem('nexus_lostfound');
    return saved ? JSON.parse(saved) : SEED_ITEMS;
  });

  const [marketplace, setMarketplace] = useState<MarketplaceItem[]>(() => {
    const saved = localStorage.getItem('nexus_marketplace');
    return saved ? JSON.parse(saved) : [
      { id: '1', title: "Engineering Physics Book", price: 15, seller: "John D.", category: "Books", description: "Almost new condition.", image: "https://images.unsplash.com/photo-1544716278-e513176f20b5?auto=format&fit=crop&q=80&w=400", status: 'available', createdAt: new Date().toISOString() },
      { id: '2', title: "Scientific Calculator", price: 25, seller: "Sarah M.", category: "Electronics", description: "CASIO fx-991EX.", image: "https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?auto=format&fit=crop&q=80&w=400", status: 'available', createdAt: new Date().toISOString() },
    ];
  });

  const [rides, setRides] = useState<Ride[]>(() => {
    const saved = localStorage.getItem('nexus_rides');
    return saved ? JSON.parse(saved) : [
      { id: '1', to: "Airport", from: "Campus Gate 1", date: "2024-05-20", time: "16:00", seats: 2, totalSeats: 4, price: "$5", driver: "Alex", passengers: ["Sam"] },
    ];
  });

  /* ── Persistence ─────────────────── */
  useEffect(() => {
    localStorage.setItem('nexus_lostfound', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('nexus_marketplace', JSON.stringify(marketplace));
  }, [marketplace]);

  useEffect(() => {
    localStorage.setItem('nexus_rides', JSON.stringify(rides));
  }, [rides]);

  const [showReportModal, setShowReportModal] = useState(false);
  const [showMarketModal, setShowMarketModal] = useState(false);
  const [showRideModal, setShowRideModal] = useState(false);
  
  const [contactModal, setContactModal] = useState<LostFoundItem | null>(null);
  const [detailModal, setDetailModal] = useState<LostFoundItem | null>(null);
  const [resolveConfirm, setResolveConfirm] = useState<LostFoundItem | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<LostFoundItem | null>(null);
  
  const [lostFoundFilter, setLostFoundFilter] = useState<"All" | "Lost" | "Found" | "Resolved">("All");
  const [lostFoundSearch, setLostFoundSearch] = useState("");
  const [notification, setNotification] = useState<{ message: string; type: "success" | "info" } | null>(null);

  /* ── Form States ──────────── */
  const [reportType, setReportType] = useState<"Lost" | "Found">("Lost");
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [formCategory, setFormCategory] = useState(CATEGORIES[0]);
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formImage, setFormImage] = useState<string | null>(null);
  const [formImageName, setFormImageName] = useState<string | null>(null);
  const [formPrice, setFormPrice] = useState("");
  const [formFrom, setFormFrom] = useState("");
  const [formTo, setFormTo] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formTime, setFormTime] = useState("");
  const [formSeats, setFormSeats] = useState("3");
  
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [showCameraStream, setShowCameraStream] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  /* ── Logic Handlers ─────────────── */
  
  const handleCreateMarketListing = () => {
    if (!formTitle || !formPrice || !formDesc) return;
    const newItem: MarketplaceItem = {
      id: Date.now().toString(),
      title: formTitle,
      price: parseFloat(formPrice),
      description: formDesc,
      seller: "You",
      category: formCategory,
      image: formImage,
      status: 'available',
      createdAt: new Date().toISOString()
    };
    setMarketplace([newItem, ...marketplace]);
    setShowMarketModal(false);
    resetForm();
    showToast("Listing posted successfully!");
  };

  const handleCreateRide = () => {
    if (!formFrom || !formTo || !formDate || !formTime) return;
    const newRide: Ride = {
      id: Date.now().toString(),
      from: formFrom,
      to: formTo,
      date: formDate,
      time: formTime,
      seats: parseInt(formSeats),
      totalSeats: parseInt(formSeats),
      price: formPrice || "Split Fuel",
      driver: "You",
      passengers: []
    };
    setRides([newRide, ...rides]);
    setShowRideModal(false);
    resetForm();
    showToast("Ride offered successfully!");
  };

  const handleJoinRide = (rideId: string) => {
    setRides(prev => prev.map(r => {
      if (r.id === rideId && r.seats > 0 && !r.passengers.includes("You")) {
        showToast("Joined ride! Driver will be notified.");
        return { ...r, seats: r.seats - 1, passengers: [...r.passengers, "You"] };
      }
      return r;
    }));
  };

  const handlePurchaseItem = (itemId: string) => {
    setMarketplace(prev => prev.map(item => {
      if (item.id === itemId && item.status === 'available') {
        showToast(`Purchased ${item.title}! Contact seller for pickup.`);
        return { 
          ...item, 
          status: 'sold', 
          purchasedBy: 'You', 
          purchasedAt: new Date().toISOString() 
        };
      }
      return item;
    }));
  };

  /* ── Helpers ─────────────────────── */

  const showToast = useCallback((message: string, type: "success" | "info" = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  }, []);

  const resetForm = () => {
    setReportType("Lost");
    setFormTitle("");
    setFormDesc("");
    setFormLocation("");
    setFormCategory(CATEGORIES[0]);
    setFormName("");
    setFormEmail("");
    setFormPhone("");
    setFormImage(null);
    setFormImageName(null);
    setFormErrors({});
    stopCamera();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormErrors((p) => ({ ...p, image: "Please upload an image file (JPEG, PNG, etc.)" }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormErrors((p) => ({ ...p, image: "Image must be under 5 MB." }));
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormImage(reader.result as string);
      setFormImageName(file.name);
      setFormErrors((p) => {
        const copy = { ...p };
        delete copy.image;
        return copy;
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setFormImage(null);
    setFormImageName(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
    stopCamera();
  };

  /* ── Camera (live viewfinder) ──── */

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      setShowCameraStream(true);
      // Wait for the video element to be in the DOM
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      });
    } catch {
      // Fallback: if getUserMedia is denied / unavailable, use the native camera input
      cameraInputRef.current?.click();
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setFormImage(dataUrl);
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    setFormImageName(`camera-${timestamp}.jpg`);
    setFormErrors((p) => {
      const copy = { ...p };
      delete copy.image;
      return copy;
    });
    stopCamera();
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setShowCameraStream(false);
  };

  const handleCameraFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Re-use existing upload handler for native camera capture
    handleImageUpload(e);
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formTitle.trim()) errors.title = "Title is required.";
    if (!formDesc.trim()) errors.description = "Description is required.";
    if (!formLocation.trim()) errors.location = "Location is required.";
    if (!formName.trim()) errors.name = "Your name is required.";
    if (!formEmail.trim()) errors.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(formEmail)) errors.email = "Enter a valid email.";
    if (!formPhone.trim()) errors.phone = "Phone number is required.";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitReport = () => {
    if (!validateForm()) return;

    const newItem: LostFoundItem = {
      id: Date.now(),
      title: formTitle.trim(),
      description: formDesc.trim(),
      location: formLocation.trim(),
      category: formCategory,
      status: reportType,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      reporterName: formName.trim(),
      reporterEmail: formEmail.trim(),
      reporterPhone: formPhone.trim(),
      imageUrl: formImage,
    };

    setItems((prev) => [newItem, ...prev]);
    setShowReportModal(false);
    resetForm();
    showToast(
      reportType === "Lost"
        ? "Your lost item report has been posted! We hope someone finds it soon."
        : "Thank you for reporting a found item! The owner can now reach you."
    );
  };

  const handleMarkResolved = (item: LostFoundItem) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id
          ? {
              ...i,
              status: "Resolved" as const,
              resolvedBy: "You",
              resolvedDate: new Date().toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
            }
          : i
      )
    );
    setResolveConfirm(null);
    setDetailModal(null);
    showToast("Item has been marked as resolved! 🎉");
  };

  const handleDeleteItem = (item: LostFoundItem) => {
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    setDeleteConfirm(null);
    setDetailModal(null);
    showToast("Item removed from the board.", "info");
  };

  /* ── Filtered items ─────────────── */
  const filteredItems = items.filter((item) => {
    const matchesFilter = lostFoundFilter === "All" || item.status === lostFoundFilter;
    const q = lostFoundSearch.toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const lostCount = items.filter((i) => i.status === "Lost").length;
  const foundCount = items.filter((i) => i.status === "Found").length;
  const resolvedCount = items.filter((i) => i.status === "Resolved").length;

  /* ═══════════════════════════════════════════════════════
     Render
     ═══════════════════════════════════════════════════════ */
  return (
    <div className="flex h-full flex-col p-8 relative">
      {/* ─── Toast notification ─── */}
      {notification && (
        <div
          className={`fixed top-6 right-6 z-[100] flex items-center gap-3 rounded-xl px-5 py-3.5 shadow-lg text-sm font-medium animate-[slideIn_0.3s_ease-out] ${
            notification.type === "success"
              ? "bg-emerald-600 text-white"
              : "bg-slate-700 text-white"
          }`}
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className={`text-3xl font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Campus Hub
          </h1>
          <p className={`mt-2 ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`}>
            Buy, sell, carpool, and find lost items within campus.
          </p>
        </div>
        <div className="flex gap-3">
          {activeTab === "lost-found" && (
            <button
              onClick={() => { resetForm(); setShowReportModal(true); }}
              className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 shadow-lg shadow-red-500/20 transition-all hover:scale-105 active:scale-95"
            >
              <AlertTriangle className="h-4 w-4" />
              Report Lost
            </button>
          )}
          {activeTab === "marketplace" && (
            <button
              onClick={() => { resetForm(); setShowMarketModal(true); }}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95"
            >
              <ShoppingBag className="h-4 w-4" />
              Sell Item
            </button>
          )}
          {activeTab === "rides" && (
            <button
              onClick={() => { resetForm(); setShowRideModal(true); }}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
            >
              <Car className="h-4 w-4" />
              Offer Ride
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex space-x-4 border-b border-gray-200">
        {[
          { id: "marketplace", label: "Marketplace", icon: ShoppingBag },
          { id: "lost-found", label: "Lost & Found", icon: MapPin },
          { id: "rides", label: "Ride Share", icon: Car },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
              {tab.id === "lost-found" && lostCount > 0 && (
                <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-100 text-[10px] font-bold text-red-700">
                  {lostCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {/* ═══════════════════ MARKETPLACE ═══════════════════ */}
        {activeTab === "marketplace" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search campus marketplace..."
                  className={`w-full rounded-xl border ${isDarkMode ? 'border-slate-700 bg-slate-800 text-white' : 'border-gray-200 bg-white text-gray-900'} py-3 pl-10 pr-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm`}
                />
              </div>
              <div className="flex gap-2">
                {['All', 'Electronics', 'Books', 'Furniture'].map(cat => (
                  <button key={cat} className={`px-4 py-2 rounded-xl text-sm font-medium border ${isDarkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-gray-200 hover:bg-gray-50 text-gray-600'}`}>
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {marketplace.map((item) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={item.id}
                  className={`group overflow-hidden rounded-2xl border ${isDarkMode ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-white'} shadow-sm hover:shadow-xl transition-all duration-300`}
                >
                  <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                    {item.image ? (
                      <img src={item.image} alt={item.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-300">
                        <ImageIcon size={48} />
                      </div>
                    )}
                    <div className="absolute top-3 right-3">
                      <span className="rounded-full bg-white/90 backdrop-blur px-3 py-1 text-xs font-bold text-indigo-600 shadow-sm">
                        ${item.price}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Tag size={12} className="text-indigo-500" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">{item.category}</span>
                    </div>
                    <h3 className={`font-bold mb-1 line-clamp-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{item.title}</h3>
                    <p className={`text-xs line-clamp-2 mb-4 h-8 ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`}>{item.description}</p>
                    
                    <div className="flex flex-col gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600">
                            {item.seller[0]}
                          </div>
                          <span className={`text-xs font-medium ${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}>{item.seller}</span>
                        </div>
                        <div className="flex gap-2">
                          <button className="p-2 rounded-lg bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
                            <MessageCircle size={16} />
                          </button>
                        </div>
                      </div>
                      
                      {item.status === 'available' ? (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePurchaseItem(item.id);
                          }}
                          className="w-full py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 hover:scale-[1.02] active:scale-95 transition-all"
                        >
                          Buy Now
                        </button>
                      ) : (
                        <div className="w-full py-2 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 rounded-xl text-xs font-bold text-center border border-emerald-200 dark:border-emerald-500/30">
                          {item.purchasedBy === 'You' ? 'Bought by You' : 'Sold Out'}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* ═══════════════════ LOST & FOUND ═══════════════════ */}
        {activeTab === "lost-found" && (
          <>
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="rounded-xl border border-red-100 bg-red-50/60 p-4 text-center">
                <p className="text-2xl font-bold text-red-600">{lostCount}</p>
                <p className="text-xs font-medium text-red-500 mt-1">Lost Items</p>
              </div>
              <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-4 text-center">
                <p className="text-2xl font-bold text-amber-600">{foundCount}</p>
                <p className="text-xs font-medium text-amber-500 mt-1">Found Items</p>
              </div>
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 text-center">
                <p className="text-2xl font-bold text-emerald-600">{resolvedCount}</p>
                <p className="text-xs font-medium text-emerald-500 mt-1">Resolved</p>
              </div>
            </div>

            {/* Search + filter */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search lost & found items..."
                  value={lostFoundSearch}
                  onChange={(e) => setLostFoundSearch(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 shadow-sm"
                />
              </div>
              <div className="flex gap-2">
                {(["All", "Lost", "Found", "Resolved"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setLostFoundFilter(f)}
                    className={`rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                      lostFoundFilter === f
                        ? f === "Lost"
                          ? "bg-red-600 text-white"
                          : f === "Found"
                          ? "bg-amber-500 text-white"
                          : f === "Resolved"
                          ? "bg-emerald-600 text-white"
                          : "bg-indigo-600 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Items grid */}
            {filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <MapPin className="h-16 w-16 mb-4 opacity-30" />
                <p className="text-lg font-medium text-gray-500">No items found</p>
                <p className="text-sm text-gray-400 mt-1">
                  {lostFoundSearch ? "Try a different search term." : "Click \"Report Lost / Found\" to add one."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 pb-4">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-lg transition-all"
                  >
                    {/* Image area */}
                    <div className="relative h-48 bg-gray-100 overflow-hidden">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                          <Camera className="h-12 w-12 text-gray-300" />
                        </div>
                      )}
                      {/* Status badge overlay */}
                      <span
                        className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur-sm ${
                          item.status === "Lost"
                            ? "bg-red-500/90 text-white"
                            : item.status === "Found"
                            ? "bg-amber-500/90 text-white"
                            : "bg-emerald-500/90 text-white"
                        }`}
                      >
                        {item.status === "Lost" && <AlertTriangle className="h-3 w-3" />}
                        {item.status === "Found" && <Eye className="h-3 w-3" />}
                        {item.status === "Resolved" && <CheckCircle2 className="h-3 w-3" />}
                        {item.status}
                      </span>
                      {/* Category badge */}
                      <span className="absolute top-3 right-3 rounded-full bg-black/40 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                        {item.category}
                      </span>
                    </div>

                    {/* Info */}
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-semibold text-gray-900 text-lg leading-snug mb-1">
                        {item.title}
                      </h3>
                      <p className="text-sm text-gray-500 line-clamp-2 mb-3">{item.description}</p>

                      <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                        <MapPin className="h-3.5 w-3.5 text-gray-400" />
                        {item.location}
                      </div>
                      <p className="text-xs text-gray-400 mb-4">
                        Reported by <span className="font-medium text-gray-600">{item.reporterName}</span>{" "}
                        on {item.date}
                      </p>

                      {item.status === "Resolved" && (
                        <div className="mb-4 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-700">
                          ✅ Resolved{item.resolvedDate ? ` on ${item.resolvedDate}` : ""}
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="mt-auto flex gap-2">
                        <button
                          onClick={() => setDetailModal(item)}
                          className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                          Details
                        </button>
                        {item.status !== "Resolved" && (
                          <>
                            <button
                              onClick={() => setContactModal(item)}
                              className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
                            >
                              <MessageCircle className="h-4 w-4" />
                              Contact
                            </button>
                            <button
                              onClick={() => setResolveConfirm(item)}
                              className="flex items-center justify-center rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100 transition-colors"
                              title="Mark as Found / Resolved"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ═══════════════════ RIDES ═══════════════════ */}
        {activeTab === "rides" && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 text-white shadow-lg shadow-emerald-500/20 mb-8">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Car className="h-6 w-6" /> Campus Carpool
                  </h2>
                  <p className="text-emerald-50 text-sm opacity-90 mt-1">Split fuel costs and make new friends on your commute.</p>
                </div>
                <div className="flex gap-4">
                  <div className="text-center px-4 py-2 bg-white/10 rounded-xl backdrop-blur-sm">
                    <p className="text-xs font-medium text-emerald-100">Active Rides</p>
                    <p className="text-lg font-bold">{rides.length}</p>
                  </div>
                  <div className="text-center px-4 py-2 bg-white/10 rounded-xl backdrop-blur-sm">
                    <p className="text-xs font-medium text-emerald-100">Seats Open</p>
                    <p className="text-lg font-bold">{rides.reduce((acc, r) => acc + r.seats, 0)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rides.map((ride) => (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={ride.id}
                  className={`relative p-5 rounded-2xl border ${isDarkMode ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-white'} shadow-sm hover:shadow-md transition-all group`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 text-sm font-bold text-emerald-500 mb-1 uppercase tracking-wider">
                        <Navigation size={14} /> {ride.price}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-emerald-500" />
                          <div className="w-0.5 h-6 bg-slate-200 dark:bg-slate-700" />
                          <div className="w-2 h-2 rounded-full border-2 border-emerald-500" />
                        </div>
                        <div className="flex flex-col gap-3">
                          <span className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{ride.from}</span>
                          <span className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{ride.to}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-xs font-bold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-gray-400'}`}>
                        <Calendar size={12} className="inline mr-1" /> {ride.date}
                      </div>
                      <div className={`text-xs font-bold ${isDarkMode ? 'text-slate-400' : 'text-gray-400'}`}>
                        <Clock size={12} className="inline mr-1" /> {ride.time}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700">
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-2">
                        {[...Array(ride.totalSeats - ride.seats)].map((_, i) => (
                          <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-800 bg-emerald-100 flex items-center justify-center text-[10px] font-bold text-emerald-600">
                            U
                          </div>
                        ))}
                        {[...Array(ride.seats)].map((_, i) => (
                          <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-800 bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-400">
                            +
                          </div>
                        ))}
                      </div>
                      <span className="text-xs font-bold text-slate-500">{ride.seats} seats left</span>
                    </div>
                    <button 
                      onClick={() => handleJoinRide(ride.id)}
                      disabled={ride.seats === 0 || ride.passengers.includes("You")}
                      className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all ${
                        ride.seats === 0 || ride.passengers.includes("You")
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                        : "bg-emerald-600 text-white hover:bg-emerald-700 hover:scale-105 active:scale-95"
                      }`}
                    >
                      {ride.passengers.includes("You") ? "Joined" : "Join Ride"}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════
         MODAL — Market Post
         ═══════════════════════════════════════════════════════ */}
      <AnimatePresence>
      {showMarketModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`relative w-full max-w-lg rounded-3xl ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-white text-gray-900'} shadow-2xl overflow-hidden my-auto`}
          >
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <ShoppingBag className="text-indigo-600" /> Sell Something
              </h2>
              <button onClick={() => setShowMarketModal(false)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Item Name</label>
                <input 
                  type="text" 
                  value={formTitle} 
                  onChange={(e) => setFormTitle(e.target.value)} 
                  className={`w-full px-4 py-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} outline-none focus:ring-2 focus:ring-indigo-500`} 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Price ($)</label>
                  <input 
                    type="number" 
                    value={formPrice} 
                    onChange={(e) => setFormPrice(e.target.value)} 
                    className={`w-full px-4 py-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} outline-none focus:ring-2 focus:ring-indigo-500`} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Category</label>
                  <select 
                    value={formCategory} 
                    onChange={(e) => setFormCategory(e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} outline-none focus:ring-2 focus:ring-indigo-500`}
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Books">Books</option>
                    <option value="Furniture">Furniture</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Description</label>
                <textarea 
                  value={formDesc} 
                  onChange={(e) => setFormDesc(e.target.value)} 
                  className={`w-full h-24 px-4 py-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} outline-none focus:ring-2 focus:ring-indigo-500 resize-none`} 
                />
              </div>
              <button 
                onClick={handleCreateMarketListing}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/25 transition-all active:scale-[0.98]"
              >
                Post Listing
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
         MODAL — Ride Offer
         ═══════════════════════════════════════════════════════ */}
      {showRideModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`relative w-full max-w-lg rounded-3xl ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-white text-gray-900'} shadow-2xl overflow-hidden my-auto`}
          >
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Car className="text-emerald-600" /> Offer Ride
              </h2>
              <button onClick={() => setShowRideModal(false)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">From</label>
                  <input type="text" value={formFrom} onChange={(e) => setFormFrom(e.target.value)} className={`w-full px-4 py-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} outline-none focus:ring-2 focus:ring-emerald-500`} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">To</label>
                  <input type="text" value={formTo} onChange={(e) => setFormTo(e.target.value)} className={`w-full px-4 py-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} outline-none focus:ring-2 focus:ring-emerald-500`} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Date</label>
                  <input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} className={`w-full px-4 py-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} outline-none focus:ring-2 focus:ring-emerald-500`} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Time</label>
                  <input type="time" value={formTime} onChange={(e) => setFormTime(e.target.value)} className={`w-full px-4 py-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} outline-none focus:ring-2 focus:ring-emerald-500`} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Seats Available</label>
                <input type="number" min="1" max="10" value={formSeats} onChange={(e) => setFormSeats(e.target.value)} className={`w-full px-4 py-3 rounded-xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'} outline-none focus:ring-2 focus:ring-emerald-500`} />
              </div>
              <button 
                onClick={handleCreateRide}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/25 transition-all active:scale-[0.98]"
              >
                Post Ride Offer
              </button>
            </div>
          </motion.div>
        </div>
      )}
      </AnimatePresence>

      {/* ═══════════════════════════════════════════════════════
         MODAL — Report Lost / Found
         ═══════════════════════════════════════════════════════ */}
      {showReportModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-2xl my-auto">
            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4 rounded-t-2xl">
              <h2 className="text-xl font-bold text-gray-900">Report Lost / Found Item</h2>
              <button
                onClick={() => {
                  setShowReportModal(false);
                  resetForm();
                }}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Report type toggle */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">What are you reporting?</label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setReportType("Lost")}
                    className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold border-2 transition-colors ${
                      reportType === "Lost"
                        ? "border-red-500 bg-red-50 text-red-700"
                        : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
                    }`}
                  >
                    <AlertTriangle className="h-4 w-4" />
                    I Lost Something
                  </button>
                  <button
                    onClick={() => setReportType("Found")}
                    className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold border-2 transition-colors ${
                      reportType === "Found"
                        ? "border-amber-500 bg-amber-50 text-amber-700"
                        : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
                    }`}
                  >
                    <Eye className="h-4 w-4" />
                    I Found Something
                  </button>
                </div>
              </div>

              {/* Image upload / camera */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Add Photo <span className="text-gray-400 font-normal">(upload or use camera)</span>
                </label>

                {/* Preview of captured / uploaded image */}
                {formImage ? (
                  <div className="relative rounded-xl overflow-hidden border-2 border-indigo-200 bg-indigo-50">
                    <img
                      src={formImage}
                      alt="Preview"
                      className="w-full h-56 object-cover"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent px-4 py-3 flex items-center justify-between">
                      <span className="text-sm text-white font-medium truncate">{formImageName}</span>
                      <button
                        onClick={handleRemoveImage}
                        className="flex items-center gap-1 rounded-lg bg-white/20 backdrop-blur-sm px-3 py-1.5 text-xs font-medium text-white hover:bg-white/30 transition-colors"
                      >
                        <X className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                ) : showCameraStream ? (
                  /* ── Live camera viewfinder ── */
                  <div className="relative rounded-xl overflow-hidden border-2 border-indigo-400 bg-black">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-64 object-cover"
                    />
                    {/* Hidden canvas for capturing */}
                    <canvas ref={canvasRef} className="hidden" />

                    {/* Camera overlay controls */}
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent px-4 py-4 flex items-center justify-center gap-4">
                      <button
                        onClick={stopCamera}
                        className="flex items-center gap-1.5 rounded-lg bg-white/20 backdrop-blur-sm px-4 py-2 text-xs font-medium text-white hover:bg-white/30 transition-colors"
                      >
                        <X className="h-4 w-4" />
                        Cancel
                      </button>
                      <button
                        onClick={capturePhoto}
                        className="camera-capture-btn flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-lg hover:scale-105 transition-transform"
                        title="Capture Photo"
                      >
                        <div className="h-12 w-12 rounded-full border-4 border-indigo-600 bg-white flex items-center justify-center">
                          <Camera className="h-5 w-5 text-indigo-600" />
                        </div>
                      </button>
                      <div className="w-[76px]" /> {/* spacer for centering */}
                    </div>

                    {/* Viewfinder corner marks */}
                    <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-white/60 rounded-tl" />
                    <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-white/60 rounded-tr" />
                    <div className="absolute bottom-16 left-3 w-6 h-6 border-b-2 border-l-2 border-white/60 rounded-bl" />
                    <div className="absolute bottom-16 right-3 w-6 h-6 border-b-2 border-r-2 border-white/60 rounded-br" />
                  </div>
                ) : (
                  /* ── Dual option: Upload or Camera ── */
                  <div className="grid grid-cols-2 gap-3">
                    {/* Upload from gallery */}
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50/50 py-8 hover:border-indigo-400 hover:bg-indigo-50/30 transition-colors group"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200 transition-colors mb-2.5">
                        <Upload className="h-5 w-5" />
                      </div>
                      <p className="text-sm font-semibold text-gray-700">Upload Photo</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">from gallery / files</p>
                    </div>

                    {/* Take a photo with camera */}
                    <div
                      onClick={startCamera}
                      className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-amber-300 bg-amber-50/30 py-8 hover:border-amber-500 hover:bg-amber-50/60 transition-colors group"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600 group-hover:bg-amber-200 transition-colors mb-2.5">
                        <Camera className="h-5 w-5" />
                      </div>
                      <p className="text-sm font-semibold text-gray-700">Take a Photo</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">use device camera</p>
                    </div>
                  </div>
                )}

                <p className="mt-2 text-xs text-gray-400 text-center">JPEG, PNG &mdash; up to 5 MB</p>

                {/* Hidden file inputs */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                {/* Native camera capture fallback (mobile devices) */}
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleCameraFileInput}
                  className="hidden"
                />
                {formErrors.image && (
                  <p className="mt-1.5 text-xs text-red-500">{formErrors.image}</p>
                )}
              </div>

              {/* Title & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Item Title *</label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Blue Water Bottle"
                    className={`w-full rounded-xl border ${formErrors.title ? "border-red-400" : "border-gray-200"} py-2.5 px-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                  />
                  {formErrors.title && <p className="mt-1 text-xs text-red-500">{formErrors.title}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Category *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 py-2.5 px-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description *</label>
                <textarea
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Describe the item in detail — color, brand, distinguishing marks, etc."
                  rows={3}
                  className={`w-full rounded-xl border ${formErrors.description ? "border-red-400" : "border-gray-200"} py-2.5 px-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none`}
                />
                {formErrors.description && (
                  <p className="mt-1 text-xs text-red-500">{formErrors.description}</p>
                )}
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  {reportType === "Lost" ? "Last Seen Location *" : "Found at Location *"}
                </label>
                <input
                  type="text"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  placeholder="e.g. Library 2nd Floor, Near Window"
                  className={`w-full rounded-xl border ${formErrors.location ? "border-red-400" : "border-gray-200"} py-2.5 px-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                />
                {formErrors.location && (
                  <p className="mt-1 text-xs text-red-500">{formErrors.location}</p>
                )}
              </div>

              {/* Contact info */}
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-5">
                <h3 className="text-sm font-semibold text-indigo-800 mb-3 flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  Your Contact Information
                </h3>
                <p className="text-xs text-indigo-600/70 mb-4">
                  This will be shown when someone clicks "Contact" on your post.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
                    <input
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Your name"
                      className={`w-full rounded-lg border ${formErrors.name ? "border-red-400" : "border-gray-200"} py-2 px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                    />
                    {formErrors.name && <p className="mt-1 text-xs text-red-500">{formErrors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Email *</label>
                    <input
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className={`w-full rounded-lg border ${formErrors.email ? "border-red-400" : "border-gray-200"} py-2 px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                    />
                    {formErrors.email && <p className="mt-1 text-xs text-red-500">{formErrors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Phone *</label>
                    <input
                      type="tel"
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className={`w-full rounded-lg border ${formErrors.phone ? "border-red-400" : "border-gray-200"} py-2 px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500`}
                    />
                    {formErrors.phone && <p className="mt-1 text-xs text-red-500">{formErrors.phone}</p>}
                  </div>
                </div>
              </div>

              {/* Submit */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleSubmitReport}
                  className={`flex-1 rounded-xl py-3 text-sm font-semibold text-white shadow-sm transition-colors ${
                    reportType === "Lost"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-amber-500 hover:bg-amber-600"
                  }`}
                >
                  {reportType === "Lost" ? "🔍 Post Lost Item" : "📢 Post Found Item"}
                </button>
                <button
                  onClick={() => {
                    setShowReportModal(false);
                    resetForm();
                  }}
                  className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
         MODAL — Contact Reporter
         ═══════════════════════════════════════════════════════ */}
      {contactModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden">
            {/* Header gradient */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Contact Reporter</h2>
                <button
                  onClick={() => setContactModal(null)}
                  className="rounded-lg p-1 text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="text-indigo-100 text-sm mt-1">
                Reach out about: <span className="font-medium text-white">{contactModal.title}</span>
              </p>
            </div>

            <div className="p-6 space-y-5">
              {/* Reporter info card */}
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 font-bold text-lg">
                  {contactModal.reporterName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-lg">{contactModal.reporterName}</p>
                  <p className="text-sm text-gray-500">
                    Reported {contactModal.status === "Lost" ? "a lost" : "a found"} item
                  </p>
                </div>
              </div>

              {/* Contact cards */}
              <div className="space-y-3">
                <a
                  href={`mailto:${contactModal.reporterEmail}?subject=Regarding your ${contactModal.status.toLowerCase()} item: ${contactModal.title}`}
                  className="flex items-center gap-4 rounded-xl border border-gray-200 p-4 hover:bg-indigo-50 hover:border-indigo-200 transition-colors group"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Email</p>
                    <p className="text-sm font-semibold text-gray-900">{contactModal.reporterEmail}</p>
                  </div>
                </a>

                <a
                  href={`tel:${contactModal.reporterPhone.replace(/\D/g, "")}`}
                  className="flex items-center gap-4 rounded-xl border border-gray-200 p-4 hover:bg-emerald-50 hover:border-emerald-200 transition-colors group"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</p>
                    <p className="text-sm font-semibold text-gray-900">{contactModal.reporterPhone}</p>
                  </div>
                </a>
              </div>

              <p className="text-xs text-center text-gray-400">
                Please be respectful when contacting. Mention the item details clearly.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
         MODAL — Item Detail View
         ═══════════════════════════════════════════════════════ */}
      {detailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
            {/* Close */}
            <button
              onClick={() => setDetailModal(null)}
              className="absolute top-4 right-4 z-10 rounded-full bg-black/30 p-1.5 text-white hover:bg-black/50 transition-colors backdrop-blur-sm"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Image */}
            <div className="relative h-64 bg-gray-100">
              {detailModal.imageUrl ? (
                <img
                  src={detailModal.imageUrl}
                  alt={detailModal.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                  <ImageIcon className="h-16 w-16 text-gray-300" />
                </div>
              )}
              <span
                className={`absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-md backdrop-blur-sm ${
                  detailModal.status === "Lost"
                    ? "bg-red-500/90 text-white"
                    : detailModal.status === "Found"
                    ? "bg-amber-500/90 text-white"
                    : "bg-emerald-500/90 text-white"
                }`}
              >
                {detailModal.status === "Lost" && <AlertTriangle className="h-3.5 w-3.5" />}
                {detailModal.status === "Found" && <Eye className="h-3.5 w-3.5" />}
                {detailModal.status === "Resolved" && <CheckCircle2 className="h-3.5 w-3.5" />}
                {detailModal.status}
              </span>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">{detailModal.title}</h2>
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium">
                    {detailModal.category}
                  </span>
                  <span>•</span>
                  <span>{detailModal.date}</span>
                </div>
              </div>

              <p className="text-gray-700 leading-relaxed">{detailModal.description}</p>

              <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span className="font-medium">{detailModal.location}</span>
              </div>

              {/* Reporter */}
              <div className="flex items-center gap-3 bg-indigo-50/50 rounded-xl px-4 py-3 border border-indigo-100">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-200 text-indigo-700 font-bold text-sm">
                  {detailModal.reporterName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{detailModal.reporterName}</p>
                  <p className="text-xs text-gray-500">{detailModal.reporterEmail}</p>
                </div>
              </div>

              {detailModal.status === "Resolved" && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
                  ✅ This item has been resolved{detailModal.resolvedDate ? ` on ${detailModal.resolvedDate}` : ""}.
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                {detailModal.status !== "Resolved" && (
                  <>
                    <button
                      onClick={() => {
                        setDetailModal(null);
                        setContactModal(detailModal);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Contact Reporter
                    </button>
                    <button
                      onClick={() => {
                        setDetailModal(null);
                        setResolveConfirm(detailModal);
                      }}
                      className="flex items-center justify-center gap-2 rounded-xl border-2 border-emerald-500 px-5 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Mark Resolved
                    </button>
                  </>
                )}
                <button
                  onClick={() => {
                    setDetailModal(null);
                    setDeleteConfirm(detailModal);
                  }}
                  className="flex items-center justify-center rounded-xl border border-red-200 px-4 py-3 text-red-500 hover:bg-red-50 transition-colors"
                  title="Delete item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
         MODAL — Resolve Confirmation
         ═══════════════════════════════════════════════════════ */}
      {resolveConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Mark as Resolved?</h3>
            <p className="text-sm text-gray-500 mb-6">
              This will mark <span className="font-semibold text-gray-700">"{resolveConfirm.title}"</span> as
              resolved, meaning it has been found and returned to its owner.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setResolveConfirm(null)}
                className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleMarkResolved(resolveConfirm)}
                className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Yes, Mark Resolved
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
         MODAL — Delete Confirmation
         ═══════════════════════════════════════════════════════ */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <Trash2 className="h-8 w-8 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Item?</h3>
            <p className="text-sm text-gray-500 mb-6">
              Are you sure you want to remove <span className="font-semibold text-gray-700">"{deleteConfirm.title}"</span> from the Lost & Found board? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteItem(deleteConfirm)}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
