import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Edit2, Trash2, X, Save, 
  MapPin, Calendar, Star, Image as ImageIcon,
  ChevronRight, ArrowLeft
} from 'lucide-react';
import { 
  db, 
  handleFirestoreError, 
  OperationType 
} from '../firebase';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc 
} from 'firebase/firestore';
import { Destination, Package } from '../types';

const AdminView = () => {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [activeTab, setActiveTab] = useState<'destinations' | 'packages'>('destinations');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Form states
  const [destForm, setDestForm] = useState<Partial<Destination>>({
    name: '',
    region: '',
    description: '',
    image: '',
    type: 'adventure',
    price: 0
  });

  const [pkgForm, setPkgForm] = useState<Partial<Package>>({
    destination: '',
    duration: '',
    price: 0,
    rating: 5,
    image: '',
    highlights: [],
    includes: [],
    itinerary: []
  });

  useEffect(() => {
    const unsubDest = onSnapshot(collection(db, 'destinations'), (snapshot) => {
      setDestinations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Destination)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'destinations'));

    const unsubPkg = onSnapshot(collection(db, 'packages'), (snapshot) => {
      setPackages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Package)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'packages'));

    return () => {
      unsubDest();
      unsubPkg();
    };
  }, []);

  const handleSaveDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await updateDoc(doc(db, 'destinations', editingItem.id), destForm);
      } else {
        await addDoc(collection(db, 'destinations'), destForm);
      }
      setIsModalOpen(false);
      setEditingItem(null);
      setDestForm({ name: '', region: '', description: '', image: '', type: 'adventure', price: 0 });
    } catch (err) {
      handleFirestoreError(err, editingItem ? OperationType.UPDATE : OperationType.CREATE, 'destinations');
    }
  };

  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await updateDoc(doc(db, 'packages', editingItem.id), pkgForm);
      } else {
        await addDoc(collection(db, 'packages'), pkgForm);
      }
      setIsModalOpen(false);
      setEditingItem(null);
      setPkgForm({ destination: '', duration: '', price: 0, rating: 5, image: '', highlights: [], includes: [], itinerary: [] });
    } catch (err) {
      handleFirestoreError(err, editingItem ? OperationType.UPDATE : OperationType.CREATE, 'packages');
    }
  };

  const handleDelete = async (id: string, type: 'destinations' | 'packages') => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      await deleteDoc(doc(db, type, id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, type);
    }
  };

  const openEdit = (item: any, type: 'destinations' | 'packages') => {
    setEditingItem(item);
    if (type === 'destinations') {
      setDestForm(item);
      setActiveTab('destinations');
    } else {
      setPkgForm(item);
      setActiveTab('packages');
    }
    setIsModalOpen(true);
  };

  return (
    <div className="pt-32 md:pt-40 pb-32 bg-creme min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-baseline mb-16 gap-8">
          <div>
            <h1 className="text-6xl md:text-8xl font-serif font-light text-ink mb-6 italic">Admin Panel</h1>
            <p className="text-ink/50 text-lg font-light max-w-xl">Manage your destinations and tour packages. Add new experiences or update existing ones.</p>
          </div>
          <button 
            onClick={() => {
              setEditingItem(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-3 px-10 py-4 bg-redwood text-creme rounded-full font-bold uppercase text-xs tracking-widest hover:bg-ink transition-all shadow-xl shadow-redwood/20"
          >
            <Plus className="w-4 h-4" /> Add New {activeTab === 'destinations' ? 'Destination' : 'Package'}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-12 border-b border-ink/10 mb-16">
          <button 
            onClick={() => setActiveTab('destinations')}
            className={`pb-6 text-xs font-bold uppercase tracking-[0.3em] transition-all relative ${
              activeTab === 'destinations' ? 'text-redwood' : 'text-ink/30 hover:text-ink'
            }`}
          >
            Destinations ({destinations.length})
            {activeTab === 'destinations' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 w-full h-0.5 bg-redwood" />}
          </button>
          <button 
            onClick={() => setActiveTab('packages')}
            className={`pb-6 text-xs font-bold uppercase tracking-[0.3em] transition-all relative ${
              activeTab === 'packages' ? 'text-redwood' : 'text-ink/30 hover:text-ink'
            }`}
          >
            Tour Packages ({packages.length})
            {activeTab === 'packages' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 w-full h-0.5 bg-redwood" />}
          </button>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 gap-8">
          {activeTab === 'destinations' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
              {destinations.map((dest) => (
                <div key={dest.id} className="group bg-white/50 backdrop-blur-sm border border-ink/5 p-8 rounded-[60px] relative">
                  <div className="relative aspect-square rounded-[40px] overflow-hidden mb-8">
                    <img src={dest.image} alt={dest.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <h3 className="text-2xl font-serif text-ink mb-2">{dest.name}</h3>
                  <p className="text-ink/40 text-[10px] font-bold uppercase tracking-widest mb-4">{dest.region} • {dest.type}</p>
                  <p className="text-ink/60 text-sm font-light mb-8 line-clamp-2">{dest.description}</p>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => openEdit(dest, 'destinations')}
                      className="p-4 bg-ink/5 hover:bg-redwood hover:text-creme rounded-full transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(dest.id, 'destinations')}
                      className="p-4 bg-ink/5 hover:bg-redwood hover:text-creme rounded-full transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-8">
              {packages.map((pkg) => (
                <div key={pkg.id} className="flex flex-col md:flex-row gap-8 bg-white/50 backdrop-blur-sm border border-ink/5 p-8 rounded-[60px] items-center">
                  <div className="w-full md:w-48 aspect-square rounded-[30px] overflow-hidden flex-shrink-0">
                    <img src={pkg.image} alt={pkg.destination} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-serif text-ink mb-2">{pkg.destination}</h3>
                    <p className="text-ink/40 text-[10px] font-bold uppercase tracking-widest mb-4">{pkg.duration} • ${pkg.price}</p>
                    <div className="flex flex-wrap gap-2">
                      {pkg.highlights.map((h, i) => (
                        <span key={i} className="px-3 py-1 bg-ink/5 rounded-full text-[10px] font-bold text-ink/40 uppercase tracking-widest">{h}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => openEdit(pkg, 'packages')}
                      className="p-4 bg-ink/5 hover:bg-redwood hover:text-creme rounded-full transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(pkg.id, 'packages')}
                      className="p-4 bg-ink/5 hover:bg-redwood hover:text-creme rounded-full transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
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
              className="bg-creme w-full max-w-3xl rounded-[60px] overflow-hidden shadow-2xl relative max-h-[90vh] overflow-y-auto p-12 md:p-20"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-8 right-8 p-3 bg-ink/5 hover:bg-ink/10 rounded-full text-ink transition-all z-10"
              >
                <X className="w-6 h-6" />
              </button>

              <h2 className="text-4xl font-serif text-ink mb-12 italic">
                {editingItem ? 'Edit' : 'Add New'} {activeTab === 'destinations' ? 'Destination' : 'Package'}
              </h2>

              {activeTab === 'destinations' ? (
                <form onSubmit={handleSaveDestination} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em]">Name</label>
                      <input 
                        type="text" 
                        required
                        value={destForm.name}
                        onChange={e => setDestForm({...destForm, name: e.target.value})}
                        className="w-full bg-transparent border-none border-b border-ink/10 py-3 text-ink focus:ring-0 focus:border-redwood transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em]">Region</label>
                      <input 
                        type="text" 
                        required
                        value={destForm.region}
                        onChange={e => setDestForm({...destForm, region: e.target.value})}
                        className="w-full bg-transparent border-none border-b border-ink/10 py-3 text-ink focus:ring-0 focus:border-redwood transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em]">Description</label>
                    <textarea 
                      required
                      value={destForm.description}
                      onChange={e => setDestForm({...destForm, description: e.target.value})}
                      className="w-full bg-transparent border-none border-b border-ink/10 py-3 text-ink focus:ring-0 focus:border-redwood transition-all"
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em]">Image URL</label>
                      <input 
                        type="url" 
                        required
                        value={destForm.image}
                        onChange={e => setDestForm({...destForm, image: e.target.value})}
                        className="w-full bg-transparent border-none border-b border-ink/10 py-3 text-ink focus:ring-0 focus:border-redwood transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em]">Price</label>
                      <input 
                        type="number" 
                        required
                        value={destForm.price}
                        onChange={e => setDestForm({...destForm, price: Number(e.target.value)})}
                        className="w-full bg-transparent border-none border-b border-ink/10 py-3 text-ink focus:ring-0 focus:border-redwood transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em]">Type</label>
                    <select 
                      value={destForm.type}
                      onChange={e => setDestForm({...destForm, type: e.target.value as any})}
                      className="w-full bg-transparent border-none border-b border-ink/10 py-3 text-ink focus:ring-0 focus:border-redwood transition-all"
                    >
                      <option value="adventure">Adventure</option>
                      <option value="luxury">Luxury</option>
                      <option value="cultural">Cultural</option>
                      <option value="nature">Nature</option>
                    </select>
                  </div>
                  <button className="w-full py-5 bg-redwood text-creme rounded-full font-bold uppercase text-xs tracking-widest hover:bg-ink transition-all">
                    {editingItem ? 'Update' : 'Create'} Destination
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSavePackage} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em]">Destination Name</label>
                      <input 
                        type="text" 
                        required
                        value={pkgForm.destination}
                        onChange={e => setPkgForm({...pkgForm, destination: e.target.value})}
                        className="w-full bg-transparent border-none border-b border-ink/10 py-3 text-ink focus:ring-0 focus:border-redwood transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em]">Duration</label>
                      <input 
                        type="text" 
                        required
                        value={pkgForm.duration}
                        onChange={e => setPkgForm({...pkgForm, duration: e.target.value})}
                        className="w-full bg-transparent border-none border-b border-ink/10 py-3 text-ink focus:ring-0 focus:border-redwood transition-all"
                        placeholder="e.g. 7 Days"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em]">Price</label>
                      <input 
                        type="number" 
                        required
                        value={pkgForm.price}
                        onChange={e => setPkgForm({...pkgForm, price: Number(e.target.value)})}
                        className="w-full bg-transparent border-none border-b border-ink/10 py-3 text-ink focus:ring-0 focus:border-redwood transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em]">Rating</label>
                      <input 
                        type="number" 
                        step="0.1"
                        min="0"
                        max="5"
                        required
                        value={pkgForm.rating}
                        onChange={e => setPkgForm({...pkgForm, rating: Number(e.target.value)})}
                        className="w-full bg-transparent border-none border-b border-ink/10 py-3 text-ink focus:ring-0 focus:border-redwood transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em]">Image URL</label>
                    <input 
                      type="url" 
                      required
                      value={pkgForm.image}
                      onChange={e => setPkgForm({...pkgForm, image: e.target.value})}
                      className="w-full bg-transparent border-none border-b border-ink/10 py-3 text-ink focus:ring-0 focus:border-redwood transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-ink/30 uppercase tracking-[0.3em]">Highlights (comma separated)</label>
                    <input 
                      type="text" 
                      required
                      value={pkgForm.highlights?.join(', ')}
                      onChange={e => setPkgForm({...pkgForm, highlights: e.target.value.split(',').map(s => s.trim())})}
                      className="w-full bg-transparent border-none border-b border-ink/10 py-3 text-ink focus:ring-0 focus:border-redwood transition-all"
                    />
                  </div>
                  <button className="w-full py-5 bg-redwood text-creme rounded-full font-bold uppercase text-xs tracking-widest hover:bg-ink transition-all">
                    {editingItem ? 'Update' : 'Create'} Package
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminView;
