import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Grid, Card, CardMedia, CardContent, CircularProgress, Chip } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import HomeIcon from '@mui/icons-material/Home';
import api from '../api';
import Footer from '../components/Footer';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await api.get('/properties');
        const properties = response.data || [];
        // Get latest 6 properties
        setFeatured(properties.slice(0, 6));
      } catch (error) {
        console.error('Error fetching properties:', error);
        setFeatured([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProperties();
  }, []);

  return (
    <Box>
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="app-hero"
      >
        <Box sx={{ flex: 1 }}>
          <Typography variant="h2" sx={{ fontWeight: 800, mb: 2, fontSize: { xs: '2rem', md: '3.5rem' }, lineHeight: 1.2 }}>
            Find Your Dream Home
            <br />
            <span style={{ background: 'linear-gradient(135deg, #2563eb 0%, #ec4899 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Across India
            </span>
          </Typography>
          <Typography variant="h6" sx={{ color: 'text.secondary', mb: 3, fontWeight: 400 }}>
            Search properties, filter, compare, and connect directly with sellers.
            Discover your perfect home today.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button 
              component={Link} 
              to="/properties" 
              variant="contained" 
              size="large"
              sx={{ 
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #1e40af 0%, #2563eb 100%)',
                }
              }}
            >
              Explore Properties
            </Button>
            <Button 
              component={Link} 
              to="/about" 
              variant="outlined" 
              size="large"
              sx={{ px: 4, py: 1.5 }}
            >
              Learn More
            </Button>
          </Box>
        </Box>
        <Box sx={{ display: { xs: 'none', md: 'block' }, flex: 1 }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Box
              sx={{
                width: '100%',
                height: 400,
                borderRadius: 4,
                background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1) 0%, rgba(236, 72, 153, 0.1) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 120,
                color: 'primary.main'
              }}
            >
              <HomeIcon sx={{ fontSize: 200, opacity: 0.3 }} />
            </Box>
          </motion.div>
        </Box>
      </motion.div>

      {/* Featured Listings */}
      <Box sx={{ mt: 6, mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Featured Properties
          </Typography>
          <Button component={Link} to="/properties" variant="text" sx={{ fontWeight: 600 }}>
            View All →
          </Button>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : featured.length === 0 ? (
          <Typography variant="body1" color="text.secondary" align="center" sx={{ py: 8 }}>
            No properties available. Check back later!
          </Typography>
        ) : (
          <Grid container spacing={3}>
            {featured.map((property, idx) => (
              <Grid item xs={12} sm={6} md={4} key={property._id || property.id || idx}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  whileHover={{ y: -8 }}
                >
                  <Card 
                    sx={{ 
                      height: '100%', 
                      display: 'flex', 
                      flexDirection: 'column',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onClick={() => navigate(`/property/${property._id || property.id}`)}
                  >
                    <CardMedia
                      component="img"
                      height="200"
                      image={property.image || 'https://via.placeholder.com/400x200?text=Property'}
                      alt={property.title}
                      sx={{ objectFit: 'cover' }}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <LocationOnIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          {property.location}
                        </Typography>
                      </Box>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                        {property.title}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                        {property.type && <Chip label={property.type} size="small" color="primary" variant="outlined" />}
                        {property.bhk && <Chip label={`${property.bhk} BHK`} size="small" />}
                      </Box>
                      <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 700 }}>
                        ₹{Number(property.price || 0).toLocaleString()}
                      </Typography>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {/* Footer */}
      <Footer />
    </Box>
  );
}
