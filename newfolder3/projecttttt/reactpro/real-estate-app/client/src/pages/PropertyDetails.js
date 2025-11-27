import React from 'react';
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box, Grid, Typography, Paper, Chip, Button,
  CardMedia, IconButton, CircularProgress
} from '@mui/material';
import api from '../api';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ChatBox from '../components/ChatBox'; // Your existing ChatBox import
import MortgageCalculator from '../components/MortgageCalculator';

export default function PropertyDetail() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mainImageIndex, setMainImageIndex] = useState(0);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const response = await api.get(`/properties/${id}`);
        setProperty(response.data);
        setMainImageIndex(0); // Reset image index when property changes
      } catch (error) {
        console.error('Error fetching property:', error);
        setProperty(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!property) {
    return <Typography variant="h5" align="center" sx={{ mt: 5 }}>Property not found.</Typography>;
  }

  // Use the gallery if it exists in your data, otherwise default to the main image
  const gallery = property.gallery || [property.image]; 

  const handleNextImage = () => {
    setMainImageIndex((prevIndex) => (prevIndex + 1) % gallery.length);
  };

  const handlePrevImage = () => {
    setMainImageIndex((prevIndex) => (prevIndex - 1 + gallery.length) % gallery.length);
  };

  return (
    <Box>
      <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1200, mx: 'auto' }}>
        <Grid container spacing={4}>
          {/* Left Side: Photo Gallery & Details */}
          <Grid item xs={12} md={7}>
            <Paper elevation={3} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
              {/* --- NEW: Photo Gallery --- */}
              <Box sx={{ mb: 3, position: 'relative' }}>
                <CardMedia
                  component="img"
                  image={gallery[mainImageIndex]}
                  alt={`View ${mainImageIndex + 1} of ${property.title}`}
                  sx={{ height: { xs: 250, md: 400 }, borderRadius: 2, objectFit: 'cover' }}
                />
                {gallery.length > 1 && (
                  <>
                    <IconButton onClick={handlePrevImage} sx={{ position: 'absolute', top: '50%', left: 8, transform: 'translateY(-50%)', backgroundColor: 'rgba(255, 255, 255, 0.7)' }}>
                      <ArrowBackIosNewIcon />
                    </IconButton>
                    <IconButton onClick={handleNextImage} sx={{ position: 'absolute', top: '50%', right: 8, transform: 'translateY(-50%)', backgroundColor: 'rgba(255, 255, 255, 0.7)' }}>
                      <ArrowForwardIosIcon />
                    </IconButton>
                  </>
                )}
              </Box>
              
              <Typography variant="h4" gutterBottom sx={{ fontSize: { xs: '1.8rem', md: '2.2rem' } }}>{property.title}</Typography>
              <Typography variant="h6" color="text.secondary" gutterBottom>{property.location}</Typography>
              <Typography variant="h5" color="primary" sx={{ fontWeight: 'bold', my: 2 }}>
                ₹ {Number(property.price).toLocaleString('en-IN')}/month
              </Typography>
              
              {/* --- NEW: Property Details Chips --- */}
              <Box sx={{ my: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Chip label={property.type} />
                <Chip label={`${property.bhk} BHK`} />
                <Chip label={property.furnished} />
              </Box>

              <Typography variant="h6" sx={{ mt: 3 }}>Description</Typography>
              <Typography sx={{ mt: 1 }}>{property.description || 'A beautiful property located in a prime area with excellent amenities and connectivity.'}</Typography>

              <Typography variant="h6" sx={{ mt: 3 }}>Amenities</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                {property.amenities.map(amenity => (
                  <Chip key={amenity} label={amenity} variant="outlined" />
                ))}
              </Box>
            </Paper>
          </Grid>

          {/* Right Side: Map, Mortgage Calculator & Negotiation Section */}
          <Grid item xs={12} md={5}>
            {/* --- NEW: Google Maps Embed --- */}
            <Paper elevation={3} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, mb: 3 }}>
              <Typography variant="h6" gutterBottom>Location on Map</Typography>
              <Box sx={{ height: 300, borderRadius: 2, overflow: 'hidden' }}>
                <iframe
                  title="Property Location"
                  src={`https://maps.google.com/maps?q=${property.lat},${property.lng}&hl=en&z=15&output=embed`}
                  width="100%" height="100%" style={{ border: 0 }}
                  allowFullScreen="" loading="lazy"
                ></iframe>
              </Box>
            </Paper>

            {/* --- Mortgage Calculator --- */}
            <Box sx={{ mb: 3 }}>
              <MortgageCalculator propertyPrice={property.price} />
            </Box>

            {/* --- Your Existing Negotiation Section --- */}
            <Paper elevation={3} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
              <Typography variant="h6">Contact & Actions</Typography>
              <Button variant="contained" sx={{ mt: 2 }} fullWidth onClick={()=>window.dispatchEvent(new CustomEvent('openChat', { detail: property }))}>
                  Open Negotiation Chat
              </Button>
              <Typography sx={{ mt: 1, color: '#6b7280', textAlign: 'center' }}>
                  You can make an offer directly in chat.
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Box>
      {/* Your Existing ChatBox Component */}
      <ChatBox />
    </Box>
  );
}

