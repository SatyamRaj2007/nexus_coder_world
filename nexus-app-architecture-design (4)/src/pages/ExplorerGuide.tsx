import { useState, useEffect, useCallback } from 'react';
import {
  MapPin, Clock, Phone, Mail, Globe, Star, Search,
  BookmarkPlus, Bookmark, X, ChevronRight, Navigation,
  Send, AlertTriangle, Plus, Image as ImageIcon,
  RefreshCw, ExternalLink
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';

// ── Fix Leaflet default icon issue ──
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const userIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const destIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// ── Types ──
interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
}

interface Location {
  id: string;
  name: string;
  emoji: string;
  category: string;
  description: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  email: string;
  website: string;
  hours: Record<string, string>;
  amenities: string[];
  features: string[];
  reviews: Review[];
  photos: string[];
  capacity?: string;
}

// ── IIT Ropar Campus Data ──
const IIT_ROPAR_CENTER: [number, number] = [30.9697, 76.4735];

const defaultLocations: Location[] = [
  {
    id: '1', name: 'Central Library (LRC)', emoji: '📚',
    category: 'Academic',
    description: 'The Learning Resource Centre at IIT Ropar houses over 50,000 books, research journals, and digital resources. Features include air-conditioned reading halls, discussion rooms, a digital library section with high-speed internet, and 24/7 reading rooms during exam season.',
    address: 'Academic Block Area, IIT Ropar, Rupnagar, Punjab 140001',
    lat: 30.9697, lng: 76.4735,
    phone: '+91-1881-242100', email: 'library@iitrpr.ac.in', website: 'https://www.iitrpr.ac.in/library',
    hours: { Monday: '8:00 AM - 11:00 PM', Tuesday: '8:00 AM - 11:00 PM', Wednesday: '8:00 AM - 11:00 PM', Thursday: '8:00 AM - 11:00 PM', Friday: '8:00 AM - 11:00 PM', Saturday: '9:00 AM - 8:00 PM', Sunday: '9:00 AM - 6:00 PM' },
    amenities: ['WiFi', 'AC', 'Printing', 'Computers', 'Power Outlets'],
    features: ['24/7 Reading Room (Exams)', 'Discussion Rooms', 'E-Library Portal', 'Book Bank', 'Journal Access'],
    reviews: [
      { id: 'r1', author: 'Arjun S.', rating: 5, text: 'Best place on campus to study. The 24/7 section during exams is a lifesaver!', date: '2024-11-15' },
      { id: 'r2', author: 'Priya M.', rating: 4, text: 'Great collection of CS books. WiFi can be slow sometimes.', date: '2024-10-20' }
    ],
    photos: [], capacity: '300 seats'
  },
  {
    id: '2', name: 'Main Mess (Dining Hall)', emoji: '🍽️',
    category: 'Food',
    description: 'The central dining facility serving all hostellers at IIT Ropar. Offers breakfast, lunch, snacks, and dinner with both North Indian and South Indian options. Special meals on festivals and weekends.',
    address: 'Hostel Area, IIT Ropar, Rupnagar, Punjab 140001',
    lat: 30.9701, lng: 76.4742,
    phone: '+91-1881-242200', email: 'mess@iitrpr.ac.in', website: 'https://www.iitrpr.ac.in',
    hours: { Monday: '7:30 AM - 9:30 AM, 12:00 PM - 2:00 PM, 5:00 PM - 6:00 PM, 7:30 PM - 9:30 PM', Tuesday: '7:30 AM - 9:30 AM, 12:00 PM - 2:00 PM, 5:00 PM - 6:00 PM, 7:30 PM - 9:30 PM', Wednesday: '7:30 AM - 9:30 AM, 12:00 PM - 2:00 PM, 5:00 PM - 6:00 PM, 7:30 PM - 9:30 PM', Thursday: '7:30 AM - 9:30 AM, 12:00 PM - 2:00 PM, 5:00 PM - 6:00 PM, 7:30 PM - 9:30 PM', Friday: '7:30 AM - 9:30 AM, 12:00 PM - 2:00 PM, 5:00 PM - 6:00 PM, 7:30 PM - 9:30 PM', Saturday: '8:00 AM - 10:00 AM, 12:00 PM - 2:00 PM, 7:30 PM - 9:30 PM', Sunday: '8:00 AM - 10:00 AM, 12:00 PM - 2:00 PM, 7:30 PM - 9:30 PM' },
    amenities: ['AC', 'Water Cooler', 'Wash Basin', 'TV'],
    features: ['Veg & Non-Veg Options', 'South Indian Counter', 'Festival Specials', 'Mess Committee Feedback'],
    reviews: [
      { id: 'r3', author: 'Rahul K.', rating: 3, text: 'Food quality varies. Weekend specials are good though!', date: '2024-11-10' },
      { id: 'r4', author: 'Sneha P.', rating: 4, text: 'South Indian food is really good. Breakfast parathas are amazing.', date: '2024-10-25' }
    ],
    photos: [], capacity: '500 seats'
  },
  {
    id: '3', name: 'Health Center', emoji: '🏥',
    category: 'Medical',
    description: 'Campus medical facility with a resident doctor, nurse, and ambulance service. Provides primary healthcare, first aid, mental health counseling referrals, and a pharmacy with common medicines. 24/7 emergency services available.',
    address: 'Near Admin Block, IIT Ropar, Rupnagar, Punjab 140001',
    lat: 30.9690, lng: 76.4728,
    phone: '+91-1881-242300', email: 'health@iitrpr.ac.in', website: 'https://www.iitrpr.ac.in',
    hours: { Monday: '9:00 AM - 5:00 PM', Tuesday: '9:00 AM - 5:00 PM', Wednesday: '9:00 AM - 5:00 PM', Thursday: '9:00 AM - 5:00 PM', Friday: '9:00 AM - 5:00 PM', Saturday: '9:00 AM - 1:00 PM', Sunday: 'Emergency Only' },
    amenities: ['Ambulance', 'Pharmacy', 'First Aid'],
    features: ['24/7 Emergency', 'Resident Doctor', 'Mental Health Referrals', 'Free Medicines', 'Health Checkups'],
    reviews: [
      { id: 'r5', author: 'Amit D.', rating: 4, text: 'Quick response for emergencies. Pharmacy has all basic medicines.', date: '2024-11-05' }
    ],
    photos: [], capacity: '20 beds'
  },
  {
    id: '4', name: 'Sports Complex', emoji: '🏟️',
    category: 'Recreation',
    description: 'State-of-the-art sports facilities including a swimming pool, gymnasium, cricket ground, football field, basketball and tennis courts, badminton hall, and table tennis room. Hosts inter-IIT practice and annual sports fest Zeitgeist.',
    address: 'Sports Block, IIT Ropar, Rupnagar, Punjab 140001',
    lat: 30.9710, lng: 76.4750,
    phone: '+91-1881-242400', email: 'sports@iitrpr.ac.in', website: 'https://www.iitrpr.ac.in',
    hours: { Monday: '6:00 AM - 9:00 PM', Tuesday: '6:00 AM - 9:00 PM', Wednesday: '6:00 AM - 9:00 PM', Thursday: '6:00 AM - 9:00 PM', Friday: '6:00 AM - 9:00 PM', Saturday: '6:00 AM - 9:00 PM', Sunday: '7:00 AM - 7:00 PM' },
    amenities: ['Gym', 'Pool', 'Showers', 'Equipment'],
    features: ['Cricket Ground', 'Football Field', 'Basketball Court', 'Tennis Court', 'Swimming Pool', 'Badminton Hall', 'Table Tennis'],
    reviews: [
      { id: 'r6', author: 'Vikram R.', rating: 5, text: 'Amazing gym and pool. Best stress buster on campus!', date: '2024-11-01' },
      { id: 'r7', author: 'Kavya S.', rating: 4, text: 'Badminton courts are well maintained. Gets crowded in evenings.', date: '2024-10-15' }
    ],
    photos: [], capacity: '200+'
  },
  {
    id: '5', name: 'Chenab Hostel (Boys)', emoji: '🏠',
    category: 'Hostel',
    description: 'One of the main boys hostels at IIT Ropar. Features single and double occupancy rooms with attached washrooms, common room with TV, indoor games area, mess facility, and 24/7 WiFi connectivity.',
    address: 'Hostel Area, IIT Ropar, Rupnagar, Punjab 140001',
    lat: 30.9705, lng: 76.4748,
    phone: '+91-1881-242500', email: 'warden.chenab@iitrpr.ac.in', website: 'https://www.iitrpr.ac.in',
    hours: { Monday: 'Open 24 Hours', Tuesday: 'Open 24 Hours', Wednesday: 'Open 24 Hours', Thursday: 'Open 24 Hours', Friday: 'Open 24 Hours', Saturday: 'Open 24 Hours', Sunday: 'Open 24 Hours' },
    amenities: ['WiFi', 'Laundry', 'Water Cooler', 'Common Room', 'TV'],
    features: ['Single & Double Rooms', 'Common Room', 'Indoor Games', 'Night Canteen Nearby', 'Gym Access'],
    reviews: [
      { id: 'r8', author: 'Rohan M.', rating: 4, text: 'Good rooms. WiFi is decent. Common room is a nice hangout.', date: '2024-11-12' }
    ],
    photos: [], capacity: '250 students'
  },
  {
    id: '6', name: 'Sutlej Hostel (Girls)', emoji: '🏡',
    category: 'Hostel',
    description: 'The girls hostel at IIT Ropar with enhanced security including biometric entry. Single occupancy rooms, attached washrooms, common room, indoor games, and a separate study area. 24/7 warden on duty.',
    address: 'Hostel Area, IIT Ropar, Rupnagar, Punjab 140001',
    lat: 30.9693, lng: 76.4722,
    phone: '+91-1881-242600', email: 'warden.sutlej@iitrpr.ac.in', website: 'https://www.iitrpr.ac.in',
    hours: { Monday: 'Open 24 Hours', Tuesday: 'Open 24 Hours', Wednesday: 'Open 24 Hours', Thursday: 'Open 24 Hours', Friday: 'Open 24 Hours', Saturday: 'Open 24 Hours', Sunday: 'Open 24 Hours' },
    amenities: ['WiFi', 'Laundry', 'Security', 'Common Room', 'TV'],
    features: ['Single Rooms', 'Biometric Entry', '24/7 Security', 'Study Room', 'Guest Room Available'],
    reviews: [
      { id: 'r9', author: 'Ananya T.', rating: 5, text: 'Safe and comfortable. Rooms are spacious. Love the study room!', date: '2024-11-08' }
    ],
    photos: [], capacity: '200 students'
  },
  {
    id: '7', name: 'Student Activity Center (SAC)', emoji: '🎭',
    category: 'Recreation',
    description: 'The hub for all extracurricular activities. Houses club rooms for robotics, coding, music, dance, drama, and photography. Features an amphitheatre for events, a music room with instruments, and a dance studio.',
    address: 'Central Campus, IIT Ropar, Rupnagar, Punjab 140001',
    lat: 30.9695, lng: 76.4738,
    phone: '+91-1881-242700', email: 'sac@iitrpr.ac.in', website: 'https://www.iitrpr.ac.in',
    hours: { Monday: '9:00 AM - 10:00 PM', Tuesday: '9:00 AM - 10:00 PM', Wednesday: '9:00 AM - 10:00 PM', Thursday: '9:00 AM - 10:00 PM', Friday: '9:00 AM - 10:00 PM', Saturday: '10:00 AM - 10:00 PM', Sunday: '10:00 AM - 8:00 PM' },
    amenities: ['AC', 'Sound System', 'Projector', 'WiFi'],
    features: ['Club Rooms', 'Music Room', 'Dance Studio', 'Amphitheatre', 'Event Space', 'Photography Studio'],
    reviews: [
      { id: 'r10', author: 'Meera J.', rating: 5, text: 'This is where all the fun happens! Club activities every evening.', date: '2024-10-30' }
    ],
    photos: [], capacity: '500 (amphitheatre)'
  },
  {
    id: '8', name: 'Namma Cafe', emoji: '☕',
    category: 'Food',
    description: 'Popular campus cafe serving South Indian filter coffee, chai, maggi, sandwiches, and snacks. A favorite late-night study spot with outdoor seating and a relaxed vibe. Also serves cold coffee and shakes.',
    address: 'Near Academic Block, IIT Ropar, Rupnagar, Punjab 140001',
    lat: 30.9696, lng: 76.4740,
    phone: '+91-98765-43210', email: 'nammacafe@iitrpr.ac.in', website: 'https://www.iitrpr.ac.in',
    hours: { Monday: '8:00 AM - 12:00 AM', Tuesday: '8:00 AM - 12:00 AM', Wednesday: '8:00 AM - 12:00 AM', Thursday: '8:00 AM - 12:00 AM', Friday: '8:00 AM - 1:00 AM', Saturday: '8:00 AM - 1:00 AM', Sunday: '9:00 AM - 11:00 PM' },
    amenities: ['WiFi', 'Outdoor Seating', 'Card Payment', 'Power Outlets'],
    features: ['Filter Coffee', 'Maggi Point', 'Late Night Open', 'Outdoor Seating', 'Study Friendly'],
    reviews: [
      { id: 'r11', author: 'Deepak N.', rating: 5, text: 'Best maggi and coffee on campus! Perfect for late night coding sessions.', date: '2024-11-14' },
      { id: 'r12', author: 'Ishita R.', rating: 4, text: 'Love the filter coffee. Wish they had more seating inside.', date: '2024-10-28' }
    ],
    photos: [], capacity: '50 seats'
  },
  {
    id: '9', name: 'Administration Block', emoji: '🏛️',
    category: 'Academic',
    description: 'The main administrative building housing the Director office, Dean offices, Registrar, Academic Section, Finance, and Student Affairs. All official work like fee payment, document requests, and administrative approvals happen here.',
    address: 'Main Road, IIT Ropar, Rupnagar, Punjab 140001',
    lat: 30.9692, lng: 76.4730,
    phone: '+91-1881-242000', email: 'registrar@iitrpr.ac.in', website: 'https://www.iitrpr.ac.in',
    hours: { Monday: '9:00 AM - 5:30 PM', Tuesday: '9:00 AM - 5:30 PM', Wednesday: '9:00 AM - 5:30 PM', Thursday: '9:00 AM - 5:30 PM', Friday: '9:00 AM - 5:30 PM', Saturday: 'Closed', Sunday: 'Closed' },
    amenities: ['AC', 'Parking', 'Lift'],
    features: ['Director Office', 'Registrar', 'Academic Section', 'Fee Counter', 'Student Affairs'],
    reviews: [
      { id: 'r13', author: 'Siddharth P.', rating: 3, text: 'Work gets done but takes time. Go early to avoid long queues.', date: '2024-10-18' }
    ],
    photos: [], capacity: 'N/A'
  },
  {
    id: '10', name: 'CS & EE Department', emoji: '💻',
    category: 'Academic',
    description: 'Home to the Computer Science and Electrical Engineering departments. Features state-of-the-art labs including HPC Lab, AI/ML Lab, VLSI Lab, Cyber Security Lab, and faculty offices. Open 24/7 for research scholars.',
    address: 'Academic Block, IIT Ropar, Rupnagar, Punjab 140001',
    lat: 30.9688, lng: 76.4725,
    phone: '+91-1881-242800', email: 'cse@iitrpr.ac.in', website: 'https://www.iitrpr.ac.in/cse',
    hours: { Monday: '8:00 AM - 6:00 PM', Tuesday: '8:00 AM - 6:00 PM', Wednesday: '8:00 AM - 6:00 PM', Thursday: '8:00 AM - 6:00 PM', Friday: '8:00 AM - 6:00 PM', Saturday: '9:00 AM - 2:00 PM', Sunday: 'Closed' },
    amenities: ['WiFi', 'AC', 'Computers', 'Projector', 'Power Outlets'],
    features: ['HPC Lab', 'AI/ML Lab', 'VLSI Lab', 'Cyber Security Lab', '24/7 Research Access', 'Seminar Hall'],
    reviews: [
      { id: 'r14', author: 'Karan V.', rating: 5, text: 'Amazing labs! The HPC cluster is world-class. Great faculty.', date: '2024-11-02' }
    ],
    photos: [], capacity: '200+'
  },
  {
    id: '11', name: 'Lecture Hall Complex', emoji: '🎓',
    category: 'Academic',
    description: 'The main teaching complex with multiple lecture halls ranging from 60 to 300 capacity. All halls equipped with smart boards, projectors, AC, microphone systems, and recording facilities for hybrid classes.',
    address: 'Academic Area, IIT Ropar, Rupnagar, Punjab 140001',
    lat: 30.9694, lng: 76.4733,
    phone: '+91-1881-242900', email: 'academic@iitrpr.ac.in', website: 'https://www.iitrpr.ac.in',
    hours: { Monday: '8:00 AM - 6:00 PM', Tuesday: '8:00 AM - 6:00 PM', Wednesday: '8:00 AM - 6:00 PM', Thursday: '8:00 AM - 6:00 PM', Friday: '8:00 AM - 6:00 PM', Saturday: '8:00 AM - 1:00 PM', Sunday: 'Closed' },
    amenities: ['AC', 'Projector', 'WiFi', 'Microphone'],
    features: ['Smart Boards', '60-300 Capacity', 'Recording Setup', 'Hybrid Class Ready', 'Tutorial Rooms'],
    reviews: [
      { id: 'r15', author: 'Nisha K.', rating: 4, text: 'Well-equipped lecture halls. AC works great. Seats are comfortable.', date: '2024-10-22' }
    ],
    photos: [], capacity: '300 per hall'
  },
  {
    id: '12', name: 'Shopping Complex & ATM', emoji: '🛒',
    category: 'Services',
    description: 'Campus shopping area with a grocery store, stationery shop, photocopy center, barber shop, and fruit vendor. Also houses SBI and Canara Bank ATMs. Essential for daily needs without leaving campus.',
    address: 'Residential Area, IIT Ropar, Rupnagar, Punjab 140001',
    lat: 30.9703, lng: 76.4745,
    phone: '+91-1881-243000', email: 'estate@iitrpr.ac.in', website: 'https://www.iitrpr.ac.in',
    hours: { Monday: '8:00 AM - 9:00 PM', Tuesday: '8:00 AM - 9:00 PM', Wednesday: '8:00 AM - 9:00 PM', Thursday: '8:00 AM - 9:00 PM', Friday: '8:00 AM - 9:00 PM', Saturday: '8:00 AM - 9:00 PM', Sunday: '9:00 AM - 7:00 PM' },
    amenities: ['ATM', 'Card Payment', 'Parking'],
    features: ['Grocery Store', 'Stationery Shop', 'Photocopy Center', 'Barber Shop', 'SBI ATM', 'Canara Bank ATM', 'Fruit Vendor'],
    reviews: [
      { id: 'r16', author: 'Aditya G.', rating: 4, text: 'Has everything you need. Grocery store is well stocked.', date: '2024-11-06' }
    ],
    photos: [], capacity: 'N/A'
  }
];

// ── Helpers ──
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const categories = ['All', 'Academic', 'Food', 'Medical', 'Recreation', 'Hostel', 'Services'];

const categoryColors: Record<string, string> = {
  Academic: 'bg-blue-100 text-blue-700',
  Food: 'bg-orange-100 text-orange-700',
  Medical: 'bg-red-100 text-red-700',
  Recreation: 'bg-green-100 text-green-700',
  Hostel: 'bg-purple-100 text-purple-700',
  Services: 'bg-amber-100 text-amber-700',
};

const categoryGradients: Record<string, string> = {
  Academic: 'from-blue-500 to-indigo-600',
  Food: 'from-orange-400 to-red-500',
  Medical: 'from-red-400 to-pink-500',
  Recreation: 'from-green-400 to-emerald-600',
  Hostel: 'from-purple-400 to-violet-600',
  Services: 'from-amber-400 to-orange-500',
};

function parseTimeToMins(t: string): number {
  const m = t.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return -1;
  let h = parseInt(m[1]);
  const min = parseInt(m[2]);
  const ap = m[3].toUpperCase();
  if (ap === 'AM' && h === 12) h = 0;
  if (ap === 'PM' && h !== 12) h += 12;
  return h * 60 + min;
}

function isOpenNow(hours: Record<string, string>): { open: boolean; label: string } {
  const day = days[new Date().getDay()];
  const todayHours = hours[day];
  if (!todayHours) return { open: false, label: 'Closed' };
  if (todayHours.toLowerCase().includes('24 hour')) return { open: true, label: 'Open 24 Hours' };
  if (todayHours.toLowerCase() === 'closed') return { open: false, label: 'Closed Today' };
  if (todayHours.toLowerCase().includes('emergency')) return { open: true, label: 'Emergency Only' };

  const now = new Date().getHours() * 60 + new Date().getMinutes();
  const slots = todayHours.split(',').map(s => s.trim());
  for (const slot of slots) {
    const parts = slot.split('-').map(p => p.trim());
    if (parts.length === 2) {
      const open = parseTimeToMins(parts[0]);
      const close = parseTimeToMins(parts[1]);
      if (open >= 0 && close >= 0 && now >= open && now <= close) {
        const closeH = Math.floor(close / 60);
        const closeM = close % 60;
        const ap = closeH >= 12 ? 'PM' : 'AM';
        const dh = closeH > 12 ? closeH - 12 : closeH === 0 ? 12 : closeH;
        return { open: true, label: `Open until ${dh}:${closeM.toString().padStart(2, '0')} ${ap}` };
      }
    }
  }
  return { open: false, label: 'Closed Now' };
}

function avgRating(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  return reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
}

function distanceBetween(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ── Map Controller ──
function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => { map.setView(center, zoom); }, [map, center, zoom]);
  return null;
}

// ── Stars ──
function Stars({ rating, size = 16, interactive, onRate }: { rating: number; size?: number; interactive?: boolean; onRate?: (r: number) => void }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={size}
          className={`${i <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'} ${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : ''}`}
          onClick={() => interactive && onRate?.(i)}
        />
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════
export function ExplorerGuide({ isDarkMode: _isDarkMode }: { isDarkMode?: boolean }) {
  const [locations, setLocations] = useState<Location[]>(() => {
    try {
      const d = localStorage.getItem('nexus_explorer_v3');
      if (d) return JSON.parse(d) as Location[];
    } catch { /* ignore */ }
    return defaultLocations;
  });

  const [saved, setSaved] = useState<Set<string>>(() => {
    try {
      const d = localStorage.getItem('nexus_explorer_saved_v3');
      if (d) return new Set(JSON.parse(d) as string[]);
    } catch { /* ignore */ }
    return new Set();
  });

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [openOnly, setOpenOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [selected, setSelected] = useState<Location | null>(null);
  const [detailTab, setDetailTab] = useState<'info' | 'map' | 'reviews' | 'photos'>('info');
  const [toast, setToast] = useState('');

  // Map directions
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [route, setRoute] = useState<[number, number][] | null>(null);
  const [routeInfo, setRouteInfo] = useState<{ distance: string; time: string } | null>(null);
  const [loadingRoute, setLoadingRoute] = useState(false);

  // Review form
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState('');

  // Report form
  const [showReport, setShowReport] = useState(false);
  const [reportType, setReportType] = useState('');
  const [reportText, setReportText] = useState('');

  // Add location form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLoc, setNewLoc] = useState({ name: '', category: 'Academic', description: '', address: '', phone: '', email: '' });

  // Persist
  useEffect(() => {
    try { localStorage.setItem('nexus_explorer_v3', JSON.stringify(locations)); } catch { /* ignore */ }
  }, [locations]);

  useEffect(() => {
    try { localStorage.setItem('nexus_explorer_saved_v3', JSON.stringify([...saved])); } catch { /* ignore */ }
  }, [saved]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }, []);

  // Filter
  const filtered = locations.filter(loc => {
    if (search) {
      const q = search.toLowerCase();
      if (!loc.name.toLowerCase().includes(q) && !loc.description.toLowerCase().includes(q) && !loc.category.toLowerCase().includes(q)) return false;
    }
    if (category !== 'All' && loc.category !== category) return false;
    if (openOnly && !isOpenNow(loc.hours).open) return false;
    if (savedOnly && !saved.has(loc.id)) return false;
    return true;
  });

  const toggleSave = (id: string) => {
    setSaved(prev => {
      const n = new Set(prev);
      if (n.has(id)) { n.delete(id); showToast('Removed from saved'); }
      else { n.add(id); showToast('Location saved!'); }
      return n;
    });
  };

  const getDirections = async (loc: Location) => {
    setLoadingRoute(true);
    setRoute(null);
    setRouteInfo(null);

    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 });
      });

      const uPos: [number, number] = [pos.coords.latitude, pos.coords.longitude];
      setUserPos(uPos);

      // Fetch route from OSRM
      try {
        const res = await fetch(
          `https://router.project-osrm.org/route/v1/foot/${uPos[1]},${uPos[0]};${loc.lng},${loc.lat}?overview=full&geometries=geojson`
        );
        const data = await res.json();
        if (data.routes && data.routes.length > 0) {
          const coords = data.routes[0].geometry.coordinates.map((c: number[]) => [c[1], c[0]] as [number, number]);
          setRoute(coords);
          const dist = data.routes[0].distance;
          const dur = data.routes[0].duration;
          setRouteInfo({
            distance: dist >= 1000 ? `${(dist / 1000).toFixed(1)} km` : `${Math.round(dist)} m`,
            time: `${Math.max(1, Math.round(dur / 60))} min`
          });
        } else {
          // Fallback: straight line
          const d = distanceBetween(uPos[0], uPos[1], loc.lat, loc.lng);
          setRoute([uPos, [loc.lat, loc.lng]]);
          setRouteInfo({ distance: d >= 1000 ? `${(d / 1000).toFixed(1)} km` : `${Math.round(d)} m`, time: `${Math.max(1, Math.round(d / 80))} min` });
        }
      } catch {
        // Fallback: straight line
        const d = distanceBetween(uPos[0], uPos[1], loc.lat, loc.lng);
        setRoute([uPos, [loc.lat, loc.lng]]);
        setRouteInfo({ distance: d >= 1000 ? `${(d / 1000).toFixed(1)} km` : `${Math.round(d)} m`, time: `${Math.max(1, Math.round(d / 80))} min` });
      }
    } catch {
      showToast('Location access denied. Showing destination only.');
      setUserPos(null);
    } finally {
      setLoadingRoute(false);
    }
  };

  const openInGoogleMaps = (loc: Location) => {
    const url = userPos
      ? `https://www.google.com/maps/dir/${userPos[0]},${userPos[1]}/${loc.lat},${loc.lng}/@${loc.lat},${loc.lng},17z/data=!4m2!4m1!3e2`
      : `https://www.google.com/maps?q=${loc.lat},${loc.lng}`;
    window.open(url, '_blank');
  };

  const submitReview = () => {
    if (!selected || reviewRating === 0 || !reviewText.trim()) {
      showToast('Please add rating and review text');
      return;
    }
    const newReview: Review = {
      id: `r_${Date.now()}`,
      author: 'You',
      rating: reviewRating,
      text: reviewText.trim(),
      date: new Date().toISOString().split('T')[0]
    };
    const updated = locations.map(l =>
      l.id === selected.id ? { ...l, reviews: [...l.reviews, newReview] } : l
    );
    setLocations(updated);
    const updatedLoc = updated.find(l => l.id === selected.id)!;
    setSelected(updatedLoc);
    setReviewRating(0);
    setReviewText('');
    setShowReviewForm(false);
    showToast('Review submitted!');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selected || !e.target.files?.length) return;
    const file = e.target.files[0];
    if (file.size > 5 * 1024 * 1024) { showToast('Image must be under 5 MB'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const src = ev.target?.result as string;
      const updated = locations.map(l =>
        l.id === selected.id ? { ...l, photos: [...l.photos, src] } : l
      );
      setLocations(updated);
      setSelected(updated.find(l => l.id === selected.id)!);
      showToast('Photo added!');
    };
    reader.readAsDataURL(file);
  };

  const submitReport = () => {
    if (!reportType) { showToast('Select a report type'); return; }
    showToast('Report submitted. Thank you!');
    setShowReport(false);
    setReportType('');
    setReportText('');
  };

  const addLocation = () => {
    if (!newLoc.name.trim() || !newLoc.description.trim()) { showToast('Name and description required'); return; }
    const loc: Location = {
      id: `loc_${Date.now()}`,
      name: newLoc.name.trim(),
      emoji: '📍',
      category: newLoc.category,
      description: newLoc.description.trim(),
      address: newLoc.address.trim() || 'IIT Ropar Campus',
      lat: IIT_ROPAR_CENTER[0] + (Math.random() - 0.5) * 0.005,
      lng: IIT_ROPAR_CENTER[1] + (Math.random() - 0.5) * 0.005,
      phone: newLoc.phone, email: newLoc.email, website: '',
      hours: { Monday: '9:00 AM - 5:00 PM', Tuesday: '9:00 AM - 5:00 PM', Wednesday: '9:00 AM - 5:00 PM', Thursday: '9:00 AM - 5:00 PM', Friday: '9:00 AM - 5:00 PM', Saturday: 'Closed', Sunday: 'Closed' },
      amenities: [], features: [], reviews: [], photos: []
    };
    setLocations(prev => [...prev, loc]);
    setShowAddForm(false);
    setNewLoc({ name: '', category: 'Academic', description: '', address: '', phone: '', email: '' });
    showToast('Location added!');
  };

  const resetData = () => {
    setLocations(defaultLocations);
    setSaved(new Set());
    localStorage.removeItem('nexus_explorer_v3');
    localStorage.removeItem('nexus_explorer_saved_v3');
    showToast('Data reset to defaults');
  };

  const openDetail = (loc: Location) => {
    setSelected(loc);
    setDetailTab('info');
    setRoute(null);
    setRouteInfo(null);
    setUserPos(null);
    setShowReviewForm(false);
    setShowReport(false);
  };

  const closeDetail = () => {
    setSelected(null);
    setRoute(null);
    setRouteInfo(null);
    setUserPos(null);
  };

  return (
    <div className="flex flex-col h-full">
      {/* ─── Header ─── */}
      <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 md:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <MapPin className="text-indigo-600" size={28} />
              IIT Ropar Campus Guide
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">Explore all campus facilities with live maps and directions</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowAddForm(true)} className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
              <Plus size={16} /> Add Location
            </button>
            <button onClick={resetData} className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm hover:bg-slate-200 transition-colors" title="Reset data">
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {/* Search + Filters */}
        <div className="mt-3 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text" placeholder="Search locations..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            {categories.map(c => (
              <button key={c} onClick={() => { setCategory(c); setSavedOnly(false); }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${category === c && !savedOnly ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >{c}</button>
            ))}
            <button onClick={() => { setSavedOnly(!savedOnly); setCategory('All'); }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 transition-all ${savedOnly ? 'bg-rose-500 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            ><Bookmark size={12} /> Saved</button>
            <button onClick={() => setOpenOnly(!openOnly)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${openOnly ? 'bg-emerald-500 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >Open Now</button>
          </div>
        </div>
      </div>

      {/* ─── Campus Map Overview ─── */}
      <div className="px-4 md:px-8 pt-4 relative z-0">
        <div className="rounded-2xl overflow-hidden shadow-lg border border-slate-200 relative z-0" style={{ height: '280px' }}>
          {/* Map is only rendered if no detail modal is open to prevent z-index issues */}
          {!selected && (
            <MapContainer center={IIT_ROPAR_CENTER} zoom={16} style={{ height: '100%', width: '100%', zIndex: 0 }} scrollWheelZoom={true}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {filtered.map(loc => (
                <Marker key={loc.id} position={[loc.lat, loc.lng]} icon={destIcon}
                  eventHandlers={{ click: () => openDetail(loc) }}
                >
                  <Popup>
                    <div className="text-center">
                      <span className="text-xl">{loc.emoji}</span>
                      <p className="font-semibold text-sm mt-1">{loc.name}</p>
                      <p className={`text-xs mt-0.5 ${isOpenNow(loc.hours).open ? 'text-green-600' : 'text-red-500'}`}>
                        {isOpenNow(loc.hours).label}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          )}
          {selected && (
            <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400">
              <MapPin size={48} className="animate-pulse" />
            </div>
          )}
        </div>
      </div>

      {/* ─── Location Cards ─── */}
      <div className="flex-1 overflow-y-auto px-4 md:px-8 py-4">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <MapPin size={48} className="mb-3" />
            <p className="text-lg font-medium">No locations found</p>
            <p className="text-sm mt-1">Try changing your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(loc => {
              const status = isOpenNow(loc.hours);
              const rating = avgRating(loc.reviews);
              return (
                <div key={loc.id} onClick={() => openDetail(loc)}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
                >
                  {/* Card Header */}
                  <div className={`relative h-36 bg-gradient-to-br ${categoryGradients[loc.category] || 'from-slate-400 to-slate-600'} flex items-center justify-center`}>
                    {loc.photos.length > 0 ? (
                      <img src={loc.photos[0]} alt={loc.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-6xl group-hover:scale-110 transition-transform">{loc.emoji}</span>
                    )}
                    <div className="absolute top-3 left-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${categoryColors[loc.category] || 'bg-slate-100 text-slate-700'}`}>
                        {loc.category}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${status.open ? 'bg-green-500 text-white' : 'bg-slate-600 text-white'}`}>
                        {status.open ? '● Open' : '● Closed'}
                      </span>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleSave(loc.id); }}
                      className="absolute bottom-3 right-3 p-2 bg-white/90 rounded-full shadow hover:bg-white transition-colors"
                    >
                      {saved.has(loc.id)
                        ? <Bookmark size={16} className="fill-indigo-600 text-indigo-600" />
                        : <BookmarkPlus size={16} className="text-slate-500" />
                      }
                    </button>
                  </div>
                  {/* Card Body */}
                  <div className="p-4">
                    <h3 className="font-bold text-slate-800 text-sm">{loc.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{loc.description}</p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-1">
                        <Stars rating={Math.round(rating)} size={14} />
                        <span className="text-xs text-slate-400 ml-1">({loc.reviews.length})</span>
                      </div>
                      <div className="flex items-center gap-1 text-indigo-600 text-xs font-medium">
                        View <ChevronRight size={14} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ══════════════════════════ DETAIL MODAL ══════════════════════════ */}
      {selected && (
        <div className="fixed inset-0 nexus-modal-backdrop bg-black/60 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4" onClick={closeDetail}>
          <div className="bg-white nexus-modal-content rounded-2xl w-full max-w-3xl my-8 shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            {/* Modal Header */}
            <div className={`relative h-48 bg-gradient-to-br ${categoryGradients[selected.category] || 'from-slate-400 to-slate-600'} flex items-center justify-center`}>
              {selected.photos.length > 0 ? (
                <img src={selected.photos[0]} alt={selected.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-8xl">{selected.emoji}</span>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${isOpenNow(selected.hours).open ? 'bg-green-500' : 'bg-red-500'}`}>
                    {isOpenNow(selected.hours).label}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs bg-white/20 backdrop-blur-md">{selected.category}</span>
                </div>
                <h2 className="text-xl font-bold">{selected.name}</h2>
              </div>
              <button onClick={closeDetail} className="absolute top-3 right-3 p-2 bg-black/30 backdrop-blur-md rounded-full text-white hover:bg-black/50 transition-colors">
                <X size={18} />
              </button>
              <button onClick={() => toggleSave(selected.id)} className="absolute top-3 left-3 p-2 bg-black/30 backdrop-blur-md rounded-full text-white hover:bg-black/50 transition-colors">
                {saved.has(selected.id) ? <Bookmark size={18} className="fill-white" /> : <BookmarkPlus size={18} />}
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200">
              {(['info', 'map', 'reviews', 'photos'] as const).map(tab => (
                <button key={tab} onClick={() => setDetailTab(tab)}
                  className={`flex-1 py-3 text-sm font-medium capitalize transition-colors ${detailTab === tab ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  {tab === 'reviews' ? `Reviews (${selected.reviews.length})` : tab === 'photos' ? `Photos (${selected.photos.length})` : tab === 'map' ? '🗺️ Map' : 'ℹ️ Info'}
                </button>
              ))}
            </div>

            <div className="p-5 max-h-[60vh] overflow-y-auto">
              {/* ──── INFO TAB ──── */}
              {detailTab === 'info' && (
                <div className="space-y-5">
                  <p className="text-sm text-slate-600 leading-relaxed">{selected.description}</p>

                  {selected.capacity && (
                    <div className="bg-indigo-50 rounded-xl px-4 py-3 text-sm text-indigo-700 font-medium">
                      Capacity: {selected.capacity}
                    </div>
                  )}

                  {/* Features */}
                  {selected.features.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-slate-700 mb-2">Features</h4>
                      <div className="flex flex-wrap gap-2">
                        {selected.features.map((f, i) => (
                          <span key={i} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium">{f}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Amenities */}
                  {selected.amenities.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-slate-700 mb-2">Amenities</h4>
                      <div className="flex flex-wrap gap-2">
                        {selected.amenities.map((a, i) => (
                          <span key={i} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-medium">✓ {a}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hours */}
                  <div>
                    <h4 className="text-sm font-semibold text-slate-700 mb-2">
                      <Clock size={14} className="inline mr-1" /> Operating Hours
                    </h4>
                    <div className="bg-slate-50 rounded-xl p-3 space-y-1.5">
                      {days.map(day => {
                        const isToday = day === days[new Date().getDay()];
                        return (
                          <div key={day} className={`flex justify-between text-xs px-2 py-1 rounded-lg ${isToday ? 'bg-indigo-100 text-indigo-800 font-bold' : 'text-slate-600'}`}>
                            <span>{day}{isToday ? ' (Today)' : ''}</span>
                            <span>{selected.hours[day] || 'Closed'}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Contact */}
                  <div>
                    <h4 className="text-sm font-semibold text-slate-700 mb-2">Contact</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selected.phone && (
                        <a href={`tel:${selected.phone}`} className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl text-sm text-slate-700 hover:bg-slate-100 transition-colors">
                          <Phone size={16} className="text-indigo-600" /> {selected.phone}
                        </a>
                      )}
                      {selected.email && (
                        <a href={`mailto:${selected.email}`} className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl text-sm text-slate-700 hover:bg-slate-100 transition-colors">
                          <Mail size={16} className="text-indigo-600" /> {selected.email}
                        </a>
                      )}
                      {selected.website && (
                        <a href={selected.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl text-sm text-slate-700 hover:bg-slate-100 transition-colors">
                          <Globe size={16} className="text-indigo-600" /> Website
                        </a>
                      )}
                      <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl text-sm text-slate-700">
                        <MapPin size={16} className="text-indigo-600 shrink-0" />
                        <span className="text-xs">{selected.address}</span>
                      </div>
                    </div>
                  </div>

                  {/* Report Button */}
                  <button onClick={() => setShowReport(true)} className="w-full py-2.5 border border-slate-200 text-slate-500 rounded-xl text-sm hover:bg-slate-50 flex items-center justify-center gap-2 transition-colors">
                    <AlertTriangle size={14} /> Report an Issue
                  </button>
                </div>
              )}

              {/* ──── MAP TAB ──── */}
              {detailTab === 'map' && (
                <div className="space-y-4">
                  <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md relative z-0" style={{ height: '350px' }}>
                    <MapContainer
                      key={`${selected.id}-${userPos ? 'route' : 'base'}`}
                      center={[selected.lat, selected.lng]}
                      zoom={17}
                      style={{ height: '100%', width: '100%', zIndex: 0 }}
                      scrollWheelZoom={true}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <MapController
                        center={userPos && route ? [(userPos[0] + selected.lat) / 2, (userPos[1] + selected.lng) / 2] : [selected.lat, selected.lng]}
                        zoom={userPos ? 16 : 17}
                      />
                      <Marker position={[selected.lat, selected.lng]} icon={destIcon}>
                        <Popup>
                          <div className="text-center font-semibold text-sm">
                            {selected.emoji} {selected.name}
                          </div>
                        </Popup>
                      </Marker>
                      {userPos && (
                        <Marker position={userPos} icon={userIcon}>
                          <Popup><span className="font-semibold text-sm">📍 You are here</span></Popup>
                        </Marker>
                      )}
                      {route && (
                        <Polyline positions={route} pathOptions={{ color: '#4f46e5', weight: 5, opacity: 0.8, dashArray: '10, 6' }} />
                      )}
                    </MapContainer>
                  </div>

                  {/* Route Info */}
                  {routeInfo && (
                    <div className="bg-indigo-50 rounded-xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="bg-indigo-600 text-white p-3 rounded-full">
                          <Navigation size={20} />
                        </div>
                        <div>
                          <p className="text-sm text-slate-500">Walking Route</p>
                          <p className="text-lg font-bold text-indigo-700">{routeInfo.distance} · {routeInfo.time}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-400">🚶 Walking mode</p>
                      </div>
                    </div>
                  )}

                  {/* Buttons */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => getDirections(selected)}
                      disabled={loadingRoute}
                      className="flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50"
                    >
                      {loadingRoute ? (
                        <><RefreshCw size={16} className="animate-spin" /> Getting Route...</>
                      ) : (
                        <><Navigation size={16} /> {route ? 'Update Route' : 'Get Directions'}</>
                      )}
                    </button>
                    <button
                      onClick={() => openInGoogleMaps(selected)}
                      className="flex items-center justify-center gap-2 py-3 bg-white border-2 border-indigo-600 text-indigo-600 rounded-xl text-sm font-semibold hover:bg-indigo-50 transition-colors"
                    >
                      <ExternalLink size={16} /> Open Google Maps
                    </button>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-500">
                    <p><strong>📍 Coordinates:</strong> {selected.lat.toFixed(4)}° N, {selected.lng.toFixed(4)}° E</p>
                    <p className="mt-1"><strong>📌 Address:</strong> {selected.address}</p>
                  </div>
                </div>
              )}

              {/* ──── REVIEWS TAB ──── */}
              {detailTab === 'reviews' && (
                <div className="space-y-4">
                  {/* Rating Summary */}
                  <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-slate-800">{avgRating(selected.reviews).toFixed(1)}</p>
                      <Stars rating={Math.round(avgRating(selected.reviews))} size={16} />
                      <p className="text-xs text-slate-400 mt-1">{selected.reviews.length} reviews</p>
                    </div>
                    <div className="flex-1">
                      {[5, 4, 3, 2, 1].map(star => {
                        const count = selected.reviews.filter(r => r.rating === star).length;
                        const pct = selected.reviews.length > 0 ? (count / selected.reviews.length) * 100 : 0;
                        return (
                          <div key={star} className="flex items-center gap-2 mb-1">
                            <span className="text-xs text-slate-500 w-3">{star}</span>
                            <Star size={10} className="fill-amber-400 text-amber-400" />
                            <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                              <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-xs text-slate-400 w-5">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <button onClick={() => setShowReviewForm(!showReviewForm)}
                    className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    ✏️ Write a Review
                  </button>

                  {showReviewForm && (
                    <div className="bg-indigo-50 rounded-xl p-4 space-y-3">
                      <div>
                        <p className="text-sm font-medium text-slate-700 mb-1">Your Rating</p>
                        <Stars rating={reviewRating} size={24} interactive onRate={setReviewRating} />
                      </div>
                      <textarea
                        placeholder="Share your experience..."
                        value={reviewText} onChange={e => setReviewText(e.target.value)}
                        className="w-full p-3 border border-slate-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        rows={3}
                      />
                      <div className="flex gap-2">
                        <button onClick={submitReview} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">Submit</button>
                        <button onClick={() => { setShowReviewForm(false); setReviewRating(0); setReviewText(''); }} className="px-4 py-2 bg-slate-200 text-slate-600 rounded-lg text-sm">Cancel</button>
                      </div>
                    </div>
                  )}

                  {/* Reviews List */}
                  {selected.reviews.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <Star size={32} className="mx-auto mb-2" />
                      <p className="text-sm">No reviews yet. Be the first!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {[...selected.reviews].reverse().map(review => (
                        <div key={review.id} className="bg-white border border-slate-100 rounded-xl p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xs font-bold">
                                {review.author.charAt(0)}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-slate-800">{review.author}</p>
                                <p className="text-xs text-slate-400">{review.date}</p>
                              </div>
                            </div>
                            <Stars rating={review.rating} size={12} />
                          </div>
                          <p className="text-sm text-slate-600">{review.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ──── PHOTOS TAB ──── */}
              {detailTab === 'photos' && (
                <div className="space-y-4">
                  <label className="block w-full py-3 border-2 border-dashed border-indigo-300 rounded-xl text-center cursor-pointer hover:bg-indigo-50 transition-colors">
                    <ImageIcon size={24} className="mx-auto text-indigo-400 mb-1" />
                    <span className="text-sm text-indigo-600 font-medium">Upload a Photo</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                  </label>

                  {selected.photos.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      <ImageIcon size={40} className="mx-auto mb-2" />
                      <p className="text-sm">No photos yet. Add the first!</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {selected.photos.map((photo, i) => (
                        <div key={i} className="aspect-square rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                          <img src={photo} alt={`${selected.name} photo ${i + 1}`} className="w-full h-full object-cover hover:scale-110 transition-transform duration-300" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ REPORT MODAL ══════════════ */}
      {showReport && (
        <div className="fixed inset-0 nexus-modal-backdrop bg-black/50 flex items-center justify-center p-4" onClick={() => setShowReport(false)}>
          <div className="bg-white nexus-modal-content rounded-2xl w-full max-w-md p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><AlertTriangle size={20} className="text-amber-500" /> Report an Issue</h3>
            <div className="space-y-2">
              {['Incorrect Hours', 'Closed Permanently', 'Wrong Location', 'Incorrect Contact Info', 'Other'].map(type => (
                <label key={type} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${reportType === type ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                  <input type="radio" name="reportType" checked={reportType === type} onChange={() => setReportType(type)} className="accent-indigo-600" />
                  <span className="text-sm text-slate-700">{type}</span>
                </label>
              ))}
            </div>
            <textarea placeholder="Additional details (optional)" value={reportText} onChange={e => setReportText(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500" rows={3}
            />
            <div className="flex gap-2">
              <button onClick={submitReport} className="flex-1 py-2.5 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600 flex items-center justify-center gap-2">
                <Send size={14} /> Submit Report
              </button>
              <button onClick={() => setShowReport(false)} className="px-4 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ ADD LOCATION MODAL ══════════════ */}
      {showAddForm && (
        <div className="fixed inset-0 nexus-modal-backdrop bg-black/50 flex items-center justify-center p-4" onClick={() => setShowAddForm(false)}>
          <div className="bg-white nexus-modal-content rounded-2xl w-full max-w-md p-6 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4"><Plus size={20} className="text-indigo-600" /> Add New Location</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-600">Name *</label>
                <input type="text" placeholder="e.g., New Canteen" value={newLoc.name} onChange={e => setNewLoc({ ...newLoc, name: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Category *</label>
                <select value={newLoc.category} onChange={e => setNewLoc({ ...newLoc, category: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  {categories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Description *</label>
                <textarea placeholder="Describe this location..." value={newLoc.description} onChange={e => setNewLoc({ ...newLoc, description: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500" rows={3} />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Address</label>
                <input type="text" placeholder="IIT Ropar Campus" value={newLoc.address} onChange={e => setNewLoc({ ...newLoc, address: e.target.value })}
                  className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600">Phone</label>
                  <input type="tel" placeholder="+91-..." value={newLoc.phone} onChange={e => setNewLoc({ ...newLoc, phone: e.target.value })}
                    className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">Email</label>
                  <input type="email" placeholder="email@iitrpr.ac.in" value={newLoc.email} onChange={e => setNewLoc({ ...newLoc, email: e.target.value })}
                    className="w-full mt-1 p-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={addLocation} className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700">Add Location</button>
              <button onClick={() => setShowAddForm(false)} className="px-4 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ TOAST ══════════════ */}
      {toast && (
        <div className="fixed top-6 right-6 nexus-toast bg-slate-800 text-white px-5 py-3 rounded-xl shadow-2xl text-sm font-medium animate-[slideIn_0.3s_ease-out]">
          {toast}
        </div>
      )}
    </div>
  );
}
