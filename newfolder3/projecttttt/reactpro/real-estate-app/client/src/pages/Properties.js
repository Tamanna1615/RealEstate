import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography, Pagination, Button, Grid } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import initialPropertyData from '../data/propertyData';
import FilterBar from '../components/FilterBar';
import PropertyCard from '../components/PropertyCard';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import CompareBar from '../components/CompareBar';
import CompareDialog from '../components/CompareDialog';
import AdminPanel from '../components/AdminPanel';
import ChatBox from '../components/ChatBox';
import { useAuth } from '../context/AuthContext'; // 1. Import the useAuth hook
import api from '../api';

// Leaflet icon setup
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png')
});

export default function Properties(){
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth(); // 2. Get the current user from the context

  // --- STATE MANAGEMENT ---
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdmin, setShowAdmin] = useState(false);
  const [filters, setFilters] = useState({
    q: '', type: [], priceRange: [0, 250000], bhk: [],
    amenities: [], furnished: '', sort: '', page: 1
  });
  const [favs, setFavs] = useState([]);
  const [compareList, setCompareList] = useState([]);
  const [isCompareDialogOpen, setCompareDialogOpen] = useState(false);

  // Fetch favorites from backend
  useEffect(() => {
    const fetchFavorites = async () => {
      if (user?.email) {
        try {
        const response = await api.get(`/favorites/${user.email}`);
        const favoriteIds = response.data.map(fav => fav.propertyId);
        setFavs(favoriteIds);
      } catch (error) {
        console.error('Error fetching favorites:', error);
      }
      }
    };
    fetchFavorites();
  }, [user]);

  // Apply search query param (from Navbar) to filters
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q') || '';
    if (q !== filters.q) {
      setFilters(prev => ({ ...prev, q, page: 1 }));
    }
  }, [location.search]);

  // Fetch properties from backend
  useEffect(() => {
    const fetchProperties = async () => {
        try {
        const response = await api.get('/properties');
        setProperties(response.data);
      } catch (error) {
        console.error('Error fetching properties:', error);
        // Fallback to local data if API fails
        setProperties(initialPropertyData);
      } finally {
        setLoading(false);
      }
    };
    fetchProperties();
  }, []);

  // --- CRUD Functions for Admin Panel ---
  const addProperty = (newProperty) => {
    // newProperty likely contains `_id` when returned from backend
    setProperties(prev => [...prev, newProperty]);
  };

  const updateProperty = (updatedProperty) => {
    setProperties(prev => prev.map(p => (p._id === updatedProperty._id || p.id === updatedProperty.id) ? updatedProperty : p));
  };

  const deleteProperty = (id) => {
    setProperties(prev => prev.filter(p => p._id !== id && p.id !== id));
  };

  // --- HANDLERS & MEMOIZED DATA ---
  const fetchFavorites = async () => {
    if (user?.email) {
      try {
        const response = await api.get(`/favorites/${user.email}`);
        const favoriteIds = response.data.map(fav => fav.propertyId);
        setFavs(favoriteIds);
      } catch (error) {
        console.error('Error fetching favorites:', error);
      }
    }
  };

  const onToggleFav = async (id) => {
    if (!user || !user.email) return;
    try {
      await api.post('/favorites', { userEmail: user.email, propertyId: id });
      await fetchFavorites(); // Refresh favorites
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };
  const onClear = ()=> setFilters({ q: '', type: [], priceRange: [0, 250000], bhk: [], amenities: [], furnished: '', sort: '', page: 1 });
  const handleToggleCompare = (propertyId) => {
    setCompareList(prev => {
      if (prev.includes(propertyId)) return prev.filter(id => id !== propertyId);
      if (prev.length < 3) return [...prev, propertyId];
      alert("You can only compare up to 3 properties.");
      return prev;
    });
  };
  const handleClearCompare = () => setCompareList([]);

  const filtered = useMemo(()=>{
    let list = properties.filter(p => {
        const qMatch = !filters.q || p.location.toLowerCase().includes(filters.q.toLowerCase()) || p.title.toLowerCase().includes(filters.q.toLowerCase());
        const priceMatch = p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1];
        const typeMatch = filters.type.length === 0 || filters.type.includes(p.type);
        const bhkMatch = filters.bhk.length === 0 || filters.bhk.includes(p.bhk.toString());
        const amenitiesMatch = filters.amenities.length === 0 || (p.amenities && p.amenities.every(amenity => p.amenities.includes(amenity)));
        const furnishedMatch = !filters.furnished || p.furnished === filters.furnished;
        return qMatch && priceMatch && typeMatch && bhkMatch && amenitiesMatch && furnishedMatch;
    });
    if (filters.sort === 'price_asc') list.sort((a,b)=>a.price-b.price);
    if (filters.sort === 'price_desc') list.sort((a,b)=>b.price-a.price);
    if (filters.sort === 'date_desc') list.sort((a,b) => new Date(b.datePosted) - new Date(a.datePosted));
    return list;
  }, [filters, properties]);

  const propertiesToCompare = useMemo(() => properties.filter(p => compareList.includes(p._id)), [compareList, properties]);
  const perPage = 9;
  const pages = Math.ceil(filtered.length / perPage);
  const pageData = filtered.slice((filters.page-1)*perPage, filters.page*perPage);

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* 3. Conditionally render the Admin Panel section only for admin users */}
      {user && user.role === 'admin' && (
        <Box sx={{ mb: 4, p: 2, border: '1px solid #ddd', borderRadius: 2 }}>
          <Button onClick={() => setShowAdmin(!showAdmin)} variant="contained">
            {showAdmin ? 'Close Admin Panel' : 'Open Admin Panel'}
          </Button>
          {showAdmin && <AdminPanel properties={properties} onAdd={addProperty} onUpdate={updateProperty} onDelete={deleteProperty} />}
        </Box>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 420px' }, gap: 3, pb: compareList.length > 0 ? '100px' : 0 }}>
        <div>
          <Typography variant="h4" sx={{ mb:2, fontSize: { xs: '1.8rem', md: '2.5rem' } }}>Explore Properties</Typography>
          <FilterBar filters={filters} setFilters={setFilters} onClear={onClear} />
          
          <Grid container spacing={6}>
            {pageData.map(p => (
              <Grid item xs={12} sm={6} lg={4} key={p._id}>
                <PropertyCard
                  property={p}
                  isFav={favs.includes(p._id)}
                  onToggleFav={onToggleFav}
                  onToggleCompare={handleToggleCompare}
                  isComparing={compareList.includes(p._id)}
                />
              </Grid>
            ))}
          </Grid>
          
          <Box sx={{ display:'flex', justifyContent:'center', mt:3 }}>
            <Pagination count={pages} page={filters.page} onChange={(e,v)=>setFilters({...filters, page:v})} />
          </Box>
        </div>
        
        <div>
          <Typography variant="h6" sx={{ mb:1 }}>Map View</Typography>
          <Box className="map-column" sx={{ height: { xs: '300px', md: 'calc(100vh - 220px)' }, minHeight: '300px', borderRadius: 2, overflow: 'hidden' }}>
            <MapContainer center={[22.3511,78.6677]} zoom={5} style={{ height:'100%', width:'100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {filtered.map(p => p.lat && p.lng ? (
                <Marker key={p._id} position={[p.lat, p.lng]}>
                  <Popup>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>{p.title}</Typography>
                      <Typography variant="body2">₹{Number(p.price).toLocaleString()}</Typography>
                      <Button variant="contained" size="small" fullWidth sx={{ mt: 1 }} onClick={() => navigate(`/property/${p._id}`)}>
                        View Details
                      </Button>
                    </Box>
                  </Popup>
                </Marker>
              ) : null)}
            </MapContainer>
          </Box>
        </div>
      </Box>

      {propertiesToCompare.length > 0 && <CompareBar items={propertiesToCompare} onCompare={() => setCompareDialogOpen(true)} onClear={handleClearCompare} onRemove={handleToggleCompare} />}
      <CompareDialog open={isCompareDialogOpen} onClose={() => setCompareDialogOpen(false)} properties={propertiesToCompare} />
      <ChatBox />
    </Box>
  );
}

