import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, X, MapPin, Calendar, Star, ShieldCheck, 
  Clock, Globe, ChevronRight, Mail, Phone, 
  Instagram, Facebook, Twitter, Search, Filter,
  ArrowRight, Compass, Heart, Award, LogIn, LogOut, Settings
} from 'lucide-react';
import { 
  auth, 
  googleProvider, 
  db, 
  handleFirestoreError, 
  OperationType 
} from './firebase';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  getDocs, 
  addDoc,
  query,
  limit
} from 'firebase/firestore';
import { DESTINATIONS as INITIAL_DESTINATIONS, PACKAGES as INITIAL_PACKAGES, TESTIMONIALS } from './constants';
import { Destination, Package, UserProfile } from './types';
import AdminView from './components/AdminView';

// --- Components ---

const Navbar = ({ activePage, setActivePage, user, isAdmin }: { activePage: string, setActivePage: (p: string) => void, user: FirebaseUser | null, isAdmin: boolean }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setActivePage('home');
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const navLinks = [
    { name: 'Home', id: 'home' },
    { name: 'Destinations', id: 'destinations' },
    { name: 'Packages', id: 'packages' },
    { name: 'Contact', id: 'contact' },
  ];

  if (isAdmin) {
    navLinks.push({ name: 'Admin', id: 'admin' });
  }

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
      isScrolled ? 'bg-creme/90 backdrop-blur-md border-b border-ink/10 py-4' : 'bg-transparent py-6'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <div 
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => setActivePage('home')}
        >
          <Compass className={`w-8 h-8 ${isScrolled ? 'text-redwood' : 'text-white'}`} />
          <span className={`text-2xl font-serif font-bold tracking-tight ${isScrolled ? 'text-ink' : 'text-white'}`}>
            VANGUARD
          </span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-10">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => setActivePage(link.id)}
              className={`text-xs font-medium uppercase tracking-[0.2em] transition-all hover:text-redwood ${
                activePage === link.id 
                  ? (isScrolled ? 'text-redwood' : 'text-white border-b border-white') 
                  : (isScrolled ? 'text-ink/60' : 'text-white/80')
              }`}
            >
              {link.name}
            </button>
          ))}
          
          <div className="flex items-center gap-6">
            {user ? (
              <div className="flex items-center gap-4">
                <img src={user.photoURL || ''} alt={user.displayName || ''} className="w-8 h-8 rounded-full border border-ink/10" />
                <button 
                  onClick={handleLogout}
                  className={`p-2 rounded-full transition-all ${isScrolled ? 'text-ink hover:text-redwood' : 'text-white hover:text-creme'}`}
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest transition-all ${isScrolled ? 'text-ink hover:text-redwood' : 'text-white hover:text-creme'}`}
              >
                <LogIn className="w-5 h-5" /> Login
              </button>
            )}
            <button className={`px-8 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
              isScrolled 
                ? 'bg-redwood text-creme hover:bg-ink' 
                : 'bg-white text-ink hover:bg-creme'
            }`}>
              Book Now
            </button>
          </div>
        </div>

        {/* Mobile Toggle */}
        <button 
          className={`lg:hidden ${isScrolled ? 'text-ink' : 'text-white'}`}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X className={isScrolled ? 'text-ink' : 'text-white'} /> : <Menu className={isScrolled ? 'text-ink' : 'text-white'} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-creme shadow-2xl p-8 lg:hidden border-t border-ink/5"
          >
            <div className="flex flex-col gap-6">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => {
                    setActivePage(link.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`text-left text-2xl font-serif transition-all ${
                    activePage === link.id ? 'text-redwood italic' : 'text-ink/60'
                  }`}
                >
                  {link.name}
                </button>
              ))}
              
              <div className="pt-6 border-t border-ink/5 flex flex-col gap-6">
                {user ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <img src={user.photoURL || ''} alt={user.displayName || ''} className="w-10 h-10 rounded-full" />
                      <span className="text-ink font-serif">{user.displayName}</span>
                    </div>
                    <button onClick={handleLogout} className="text-redwood font-bold uppercase text-[10px] tracking-widest">Logout</button>
                  </div>
                ) : (
                  <button onClick={handleLogin} className="flex items-center gap-3 text-ink font-bold uppercase text-xs tracking-widest">
                    <LogIn className="w-5 h-5" /> Login
                  </button>
                )}
                <button className="w-full bg-redwood text-creme py-4 font-bold uppercase text-xs tracking-widest mt-4">
                  Book Now
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Footer = () => (
  <footer className="bg-ink text-creme pt-32 pb-12">
    <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-20">
      <div className="col-span-1 md:col-span-1">
        <div className="flex items-center gap-2 mb-8">
          <Compass className="w-8 h-8 text-redwood" />
          <span className="text-2xl font-serif font-bold tracking-tight">VANGUARD</span>
        </div>
        <p className="text-creme/50 text-sm leading-relaxed mb-8 font-light">
          Curating unforgettable journeys for the modern explorer. Experience the world beyond limits with our premium travel services.
        </p>
        <div className="flex gap-6">
          <Facebook className="w-5 h-5 text-creme/40 hover:text-redwood cursor-pointer transition-colors" />
          <Twitter className="w-5 h-5 text-creme/40 hover:text-redwood cursor-pointer transition-colors" />
          <Instagram className="w-5 h-5 text-creme/40 hover:text-redwood cursor-pointer transition-colors" />
        </div>
      </div>
      
      <div>
        <h4 className="text-xs font-bold uppercase tracking-[0.2em] mb-8 text-redwood">Quick Links</h4>
        <ul className="space-y-4 text-sm text-creme/60 font-light">
          <li className="hover:text-creme cursor-pointer transition-colors">About Us</li>
          <li className="hover:text-creme cursor-pointer transition-colors">Destinations</li>
          <li className="hover:text-creme cursor-pointer transition-colors">Tours & Packages</li>
          <li className="hover:text-creme cursor-pointer transition-colors">Travel Blog</li>
        </ul>
      </div>

      <div>
        <h4 className="text-xs font-bold uppercase tracking-[0.2em] mb-8 text-redwood">Support</h4>
        <ul className="space-y-4 text-sm text-creme/60 font-light">
          <li className="hover:text-creme cursor-pointer transition-colors">Customer Support</li>
          <li className="hover:text-creme cursor-pointer transition-colors">Privacy Policy</li>
          <li className="hover:text-creme cursor-pointer transition-colors">Terms & Conditions</li>
          <li className="hover:text-creme cursor-pointer transition-colors">Contact Us</li>
        </ul>
      </div>

      <div>
        <h4 className="text-xs font-bold uppercase tracking-[0.2em] mb-8 text-redwood">Newsletter</h4>
        <p className="text-sm text-creme/50 mb-6 font-light">Subscribe for travel inspiration and exclusive deals.</p>
        <div className="flex flex-col gap-4">
          <input 
            type="email" 
            placeholder="Your email" 
            className="bg-creme/5 border-none rounded-none border-b border-creme/20 px-0 py-3 text-sm w-full focus:ring-0 focus:border-redwood transition-all placeholder:text-creme/20"
          />
          <button className="bg-redwood text-creme px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-creme hover:text-ink transition-all">
            Subscribe
          </button>
        </div>
      </div>
    </div>
    <div className="max-w-7xl mx-auto px-6 mt-32 pt-8 border-t border-creme/5 text-center text-[10px] uppercase tracking-[0.3em] text-creme/30">
      © 2026 Vanguard Travels. All rights reserved.
    </div>
  </footer>
);

// --- Views ---

const HomeView = ({ onNavigate, destinations }: { onNavigate: (p: string) => void, destinations: Destination[] }) => {
  return (
    <div className="overflow-hidden">
      {/* Hero Section - Split Layout */}
      <section className="relative h-screen w-full flex flex-col md:flex-row overflow-hidden">
        <div className="w-full md:w-1/2 h-1/2 md:h-full bg-creme flex items-center justify-center pt-32 pb-12 px-12 md:p-24 relative z-20">
          <div className="max-w-xl">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-redwood text-xs font-bold uppercase tracking-[0.3em] mb-6"
            >
              Est. 1992 • Premium Travel
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-6xl md:text-8xl font-serif font-light text-ink mb-8 tracking-tight leading-[0.9]"
            >
              Explore the <br /> <span className="italic">World Beyond</span> <br /> Limits
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-lg text-ink/70 mb-12 max-w-md font-light leading-relaxed"
            >
              Curated travel experiences tailored for the modern explorer. Discover hidden gems and iconic landmarks with Vanguard.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex gap-6"
            >
              <button 
                onClick={() => onNavigate('destinations')}
                className="px-10 py-4 bg-redwood text-creme rounded-full font-bold uppercase text-xs tracking-widest hover:bg-ink transition-all"
              >
                Discover
              </button>
              <button 
                onClick={() => onNavigate('packages')}
                className="px-10 py-4 border border-ink/20 text-ink rounded-full font-bold uppercase text-xs tracking-widest hover:bg-ink hover:text-creme transition-all"
              >
                Our Tours
              </button>
            </motion.div>
          </div>
        </div>
        <div className="w-full md:w-1/2 h-1/2 md:h-full relative">
          <video 
            autoPlay 
            loop 
            muted 
            playsInline
            className="absolute top-0 left-0 w-full h-full object-cover grayscale-[0.2]"
          >
            <source src="https://assets.mixkit.co/videos/preview/mixkit-mountain-landscape-with-a-river-and-a-forest-4414-large.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-redwood/10 mix-blend-multiply" />
        </div>
      </section>

      {/* Featured Destinations - Editorial Grid */}
      <section className="py-32 bg-creme">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-baseline mb-20 gap-8">
            <div className="max-w-2xl">
              <h2 className="text-5xl md:text-7xl font-serif font-light text-ink mb-6">Featured <span className="italic">Destinations</span></h2>
              <p className="text-ink/60 text-lg font-light">Handpicked locations that offer unique experiences and breathtaking views. Each journey is a story waiting to be told.</p>
            </div>
            <button 
              onClick={() => onNavigate('destinations')}
              className="text-redwood font-bold uppercase text-xs tracking-[0.2em] border-b border-redwood pb-1 hover:text-ink hover:border-ink transition-all"
            >
              Explore All
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {destinations.slice(0, 3).map((dest, idx) => (
              <motion.div 
                key={dest.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.2 }}
                viewport={{ once: true }}
                className="group cursor-pointer"
              >
                <div className="relative aspect-[3/4] rounded-[100px] overflow-hidden mb-8 shadow-2xl shadow-ink/10">
                  <img 
                    src={dest.image} 
                    alt={dest.name} 
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-ink/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
                <div className="text-center">
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-redwood mb-2 block">
                    {dest.type} • {dest.region}
                  </span>
                  <h3 className="text-3xl font-serif text-ink mb-2 group-hover:italic transition-all">{dest.name}</h3>
                  <p className="text-ink/50 text-sm font-light max-w-xs mx-auto">{dest.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us - Minimalist */}
      <section className="py-32 border-y border-ink/10 bg-creme">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16">
            {[
              { icon: Globe, title: 'Expert Guides', desc: 'Local experts who know the hidden gems and secret spots.' },
              { icon: ShieldCheck, title: 'Secure Travel', desc: 'Comprehensive insurance and 24/7 emergency support.' },
              { icon: Clock, title: 'Custom Packages', desc: 'Tailor-made itineraries that fit your unique travel style.' },
              { icon: Award, title: 'Best Price', desc: 'Guaranteed best rates with exclusive partner discounts.' }
            ].map((feature, idx) => (
              <div key={idx} className="group">
                <feature.icon className="w-10 h-10 text-redwood mb-8 group-hover:scale-110 transition-transform" />
                <h4 className="text-2xl font-serif text-ink mb-4">{feature.title}</h4>
                <p className="text-ink/60 text-sm font-light leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-32 bg-creme border-t border-ink/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-24">
            <h2 className="text-5xl md:text-7xl font-serif font-light text-ink mb-6">Traveler <span className="italic">Stories</span></h2>
            <p className="text-ink/50 text-lg font-light max-w-xl mx-auto">Real experiences from our global community of explorers who discovered the world with Vanguard.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {TESTIMONIALS.map((t, idx) => (
              <motion.div 
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="p-12 bg-white/50 backdrop-blur-sm border border-ink/5 rounded-[60px] relative"
              >
                <div className="flex gap-1 mb-8">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-redwood text-redwood" />)}
                </div>
                <p className="text-ink/80 italic text-lg mb-10 leading-relaxed">"{t.content}"</p>
                <div className="flex items-center gap-4">
                  <img src={t.avatar} alt={t.name} className="w-14 h-14 rounded-full object-cover grayscale" referrerPolicy="no-referrer" />
                  <div>
                    <h5 className="font-serif text-xl text-ink">{t.name}</h5>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-ink/40">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-32 bg-creme">
        <div className="max-w-7xl mx-auto px-6">
          <div className="relative rounded-[80px] overflow-hidden bg-ink p-16 md:p-32 text-center text-creme shadow-2xl shadow-ink/30">
            <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
              <Compass className="w-full h-full -rotate-12 scale-150" />
            </div>
            <h2 className="text-5xl md:text-7xl font-serif font-light mb-8 relative z-10 leading-tight">Ready for your <br /> <span className="italic">Next Adventure?</span></h2>
            <p className="text-creme/50 mb-12 max-w-xl mx-auto relative z-10 font-light text-lg">Join our community of 50,000+ travelers and receive curated inspiration and exclusive offers directly to your inbox.</p>
            <div className="max-w-md mx-auto flex flex-col sm:flex-row gap-6 relative z-10">
              <input 
                type="email" 
                placeholder="Your email address" 
                className="flex-1 bg-transparent border-none border-b border-creme/20 px-0 py-4 text-creme placeholder:text-creme/20 focus:ring-0 focus:border-redwood transition-all"
              />
              <button className="px-10 py-4 bg-redwood text-creme font-bold uppercase text-xs tracking-widest hover:bg-creme hover:text-ink transition-all">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const DestinationsView = ({ destinations }: { destinations: Destination[] }) => {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filteredDestinations = destinations.filter(d => {
    const matchesFilter = filter === 'all' || d.type === filter;
    const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.region.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="pt-32 md:pt-40 pb-32 bg-creme min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-24">
          <h1 className="text-6xl md:text-8xl font-serif font-light text-ink mb-6 italic">Destinations</h1>
          <p className="text-ink/50 text-lg font-light max-w-xl">Explore our curated list of the world's most beautiful places. Each location is selected for its unique character and timeless appeal.</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-8 mb-20 justify-between items-center border-b border-ink/10 pb-8">
          <div className="flex gap-8 overflow-x-auto pb-2 w-full md:w-auto">
            {['all', 'adventure', 'luxury', 'cultural', 'nature'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`text-xs font-bold uppercase tracking-[0.2em] transition-all whitespace-nowrap ${
                  filter === f ? 'text-redwood border-b border-redwood' : 'text-ink/40 hover:text-ink'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/30" />
            <input 
              type="text" 
              placeholder="Search destinations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-4 py-2 bg-transparent border-none focus:ring-0 text-sm placeholder:text-ink/20"
            />
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16">
          <AnimatePresence mode="popLayout">
            {filteredDestinations.map((dest) => (
              <motion.div
                key={dest.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group"
              >
                <div className="relative aspect-[4/5] rounded-[80px] overflow-hidden mb-8 shadow-xl shadow-ink/5">
                  <img 
                    src={dest.image} 
                    alt={dest.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-8 right-8 px-4 py-2 bg-creme text-[10px] font-bold text-ink uppercase tracking-widest">
                    From ${dest.price}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-redwood text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                    <MapPin className="w-3 h-3" /> {dest.region}
                  </div>
                  <h3 className="text-3xl font-serif text-ink mb-4 group-hover:italic transition-all">{dest.name}</h3>
                  <p className="text-ink/50 text-sm font-light mb-8 line-clamp-2 leading-relaxed">{dest.description}</p>
                  <button className="text-xs font-bold uppercase tracking-widest text-ink hover:text-redwood transition-all flex items-center gap-2">
                    Discover <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const PackagesView = ({ packages }: { packages: Package[] }) => {
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);

  return (
    <div className="pt-32 md:pt-40 pb-32 bg-creme min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-24 text-center">
          <h1 className="text-6xl md:text-8xl font-serif font-light text-ink mb-6 italic">Tour Packages</h1>
          <p className="text-ink/50 text-lg font-light max-w-2xl mx-auto">All-inclusive experiences designed for maximum comfort and adventure. Curated with an eye for detail and a heart for discovery.</p>
        </div>

        <div className="space-y-32">
          {packages.map((pkg, idx) => (
            <motion.div 
              key={pkg.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className={`flex flex-col ${idx % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} gap-20 items-center`}
            >
              <div className="w-full md:w-1/2 aspect-square rounded-[120px] overflow-hidden shadow-2xl shadow-ink/10">
                <img 
                  src={pkg.image} 
                  alt={pkg.destination} 
                  className="w-full h-full object-cover grayscale-[0.2] hover:grayscale-0 transition-all duration-700"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="w-full md:w-1/2">
                <div className="flex items-center gap-6 mb-6">
                  <div className="flex items-center gap-1 text-redwood font-bold text-xs uppercase tracking-widest">
                    <Star className="w-4 h-4 fill-current" /> {pkg.rating}
                  </div>
                  <div className="w-1 h-1 bg-ink/20 rounded-full" />
                  <div className="text-ink/40 text-xs font-bold uppercase tracking-widest">{pkg.duration}</div>
                </div>
                <h2 className="text-5xl md:text-6xl font-serif text-ink mb-8 leading-tight">{pkg.destination}</h2>
                <div className="flex flex-wrap gap-3 mb-10">
                  {pkg.highlights.map((h, i) => (
                    <span key={i} className="px-5 py-2 border border-ink/10 text-ink/60 rounded-full text-[10px] font-bold uppercase tracking-widest">
                      {h}
                    </span>
                  ))}
                </div>
                <div className="flex items-baseline gap-4 mb-12">
                  <div className="text-5xl font-serif text-ink">${pkg.price}</div>
                  <div className="text-ink/30 text-sm font-light italic">per explorer</div>
                </div>
                <div className="flex gap-6">
                  <button 
                    onClick={() => setSelectedPackage(pkg)}
                    className="px-10 py-4 bg-redwood text-creme rounded-full font-bold uppercase text-xs tracking-widest hover:bg-ink transition-all shadow-xl shadow-redwood/20"
                  >
                    View Itinerary
                  </button>
                  <button className="p-4 rounded-full border border-ink/10 text-ink/20 hover:text-redwood hover:border-redwood transition-all">
                    <Heart className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Package Detail Modal */}
      <AnimatePresence>
        {selectedPackage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-ink/90 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-creme w-full max-w-5xl rounded-[60px] overflow-hidden shadow-2xl relative max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setSelectedPackage(null)}
                className="absolute top-8 right-8 p-3 bg-ink/5 hover:bg-ink/10 rounded-full text-ink transition-all z-10"
              >
                <X className="w-6 h-6" />
              </button>
              
              <div className="h-[400px] relative">
                <img src={selectedPackage.image} alt={selectedPackage.destination} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-creme via-creme/20 to-transparent" />
                <div className="absolute bottom-12 left-12">
                  <h3 className="text-5xl md:text-7xl font-serif text-ink mb-2">{selectedPackage.destination}</h3>
                  <p className="text-redwood font-bold uppercase tracking-[0.3em] text-xs">{selectedPackage.duration} • Signature Experience</p>
                </div>
              </div>

              <div className="p-12 md:p-20 grid grid-cols-1 lg:grid-cols-2 gap-20">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.3em] text-redwood mb-10">The Journey</h4>
                  <div className="space-y-12">
                    {selectedPackage.itinerary.map((item) => (
                      <div key={item.day} className="flex gap-8 group">
                        <div className="flex-shrink-0 w-12 h-12 border border-ink/10 text-ink rounded-full flex items-center justify-center font-serif text-xl group-hover:bg-redwood group-hover:text-creme group-hover:border-redwood transition-all">
                          {item.day}
                        </div>
                        <div>
                          <h5 className="text-xl font-serif text-ink mb-2">{item.title}</h5>
                          <p className="text-sm text-ink/50 font-light leading-relaxed">{item.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.3em] text-redwood mb-10">Inclusions</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-16">
                    {selectedPackage.includes.map((inc, i) => (
                      <div key={i} className="flex items-center gap-3 text-ink/60 text-sm font-light">
                        <div className="w-1.5 h-1.5 bg-redwood rounded-full" /> {inc}
                      </div>
                    ))}
                  </div>
                  <div className="p-12 bg-ink text-creme rounded-[60px]">
                    <div className="flex justify-between items-baseline mb-10">
                      <span className="text-creme/40 text-xs font-bold uppercase tracking-widest">Total Investment</span>
                      <span className="text-5xl font-serif">${selectedPackage.price}</span>
                    </div>
                    <button className="w-full py-5 bg-redwood text-creme rounded-full font-bold uppercase text-xs tracking-widest hover:bg-creme hover:text-ink transition-all">
                      Request Booking
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ContactView = () => {
  return (
    <div className="pt-32 md:pt-40 pb-32 bg-creme min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-32 items-start">
          {/* Left: Info */}
          <div>
            <h1 className="text-6xl md:text-8xl font-serif font-light text-ink mb-12 italic">Contact</h1>
            <p className="text-ink/50 text-lg font-light mb-16 leading-relaxed max-w-md">
              Have questions about a destination or need help planning your next adventure? Our travel experts are here to help you 24/7.
            </p>

            <div className="space-y-12 mb-20">
              <div className="flex items-start gap-8">
                <Phone className="w-6 h-6 text-redwood mt-1" />
                <div>
                  <p className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em] mb-2">Call Us</p>
                  <p className="text-2xl font-serif text-ink">+1 (555) 123-4567</p>
                </div>
              </div>
              <div className="flex items-start gap-8">
                <Mail className="w-6 h-6 text-redwood mt-1" />
                <div>
                  <p className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em] mb-2">Email Us</p>
                  <p className="text-2xl font-serif text-ink">hello@vanguardtravels.com</p>
                </div>
              </div>
              <div className="flex items-start gap-8">
                <MapPin className="w-6 h-6 text-redwood mt-1" />
                <div>
                  <p className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em] mb-2">Visit Us</p>
                  <p className="text-2xl font-serif text-ink">123 Adventure Way, San Francisco, CA</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Form */}
          <div className="bg-ink p-12 md:p-20 rounded-[80px] text-creme shadow-2xl shadow-ink/20">
            <h3 className="text-3xl font-serif mb-12">Send an <span className="italic">Inquiry</span></h3>
            <form className="space-y-10" onSubmit={(e) => e.preventDefault()}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-creme/30 uppercase tracking-[0.3em]">Full Name</label>
                  <input type="text" className="w-full bg-transparent border-none border-b border-creme/20 px-0 py-3 text-creme focus:ring-0 focus:border-redwood transition-all placeholder:text-creme/10" placeholder="John Doe" />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-creme/30 uppercase tracking-[0.3em]">Email Address</label>
                  <input type="email" className="w-full bg-transparent border-none border-b border-creme/20 px-0 py-3 text-creme focus:ring-0 focus:border-redwood transition-all placeholder:text-creme/10" placeholder="john@example.com" />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-creme/30 uppercase tracking-[0.3em]">Destination Interest</label>
                <select className="w-full bg-transparent border-none border-b border-creme/20 px-0 py-3 text-creme focus:ring-0 focus:border-redwood transition-all">
                  <option className="bg-ink">Swiss Alps</option>
                  <option className="bg-ink">Bali, Indonesia</option>
                  <option className="bg-ink">Kyoto, Japan</option>
                  <option className="bg-ink">Other</option>
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-creme/30 uppercase tracking-[0.3em]">Your Message</label>
                <textarea rows={4} className="w-full bg-transparent border-none border-b border-creme/20 px-0 py-3 text-creme focus:ring-0 focus:border-redwood transition-all placeholder:text-creme/10" placeholder="Tell us about your dream trip..." />
              </div>
              <button className="w-full py-5 bg-redwood text-creme rounded-full font-bold uppercase text-xs tracking-widest hover:bg-creme hover:text-ink transition-all">
                Send Inquiry
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Check if user is admin (by email for now as per rules)
        setIsAdmin(firebaseUser.email === 'ahmdwebs01@gmail.com');
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Data fetching
  useEffect(() => {
    const unsubDest = onSnapshot(collection(db, 'destinations'), (snapshot) => {
      if (snapshot.empty) {
        // Seed if empty
        INITIAL_DESTINATIONS.forEach(async (d) => {
          const { id, ...data } = d;
          await addDoc(collection(db, 'destinations'), data);
        });
      } else {
        setDestinations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Destination)));
      }
    });

    const unsubPkg = onSnapshot(collection(db, 'packages'), (snapshot) => {
      if (snapshot.empty) {
        // Seed if empty
        INITIAL_PACKAGES.forEach(async (p) => {
          const { id, ...data } = p;
          await addDoc(collection(db, 'packages'), data);
        });
      } else {
        setPackages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Package)));
      }
    });

    return () => {
      unsubDest();
      unsubPkg();
    };
  }, []);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activePage]);

  return (
    <div className="min-h-screen bg-creme font-sans selection:bg-redwood/20 selection:text-redwood">
      <Navbar activePage={activePage} setActivePage={setActivePage} user={user} isAdmin={isAdmin} />
      
      <main>
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
          >
            {activePage === 'home' && <HomeView onNavigate={setActivePage} destinations={destinations} />}
            {activePage === 'destinations' && <DestinationsView destinations={destinations} />}
            {activePage === 'packages' && <PackagesView packages={packages} />}
            {activePage === 'contact' && <ContactView />}
            {activePage === 'admin' && isAdmin && <AdminView />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
