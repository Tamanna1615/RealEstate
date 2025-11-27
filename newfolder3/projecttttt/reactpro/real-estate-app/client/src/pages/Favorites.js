import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, CardMedia, Button, Alert, Paper, Chip
} from '@mui/material';
import { motion } from 'framer-motion';
import FavoriteIcon from '@mui/icons-material/Favorite';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Favorites() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [properties, setProperties] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      fetchFavorites();
    }
  }, [user]);

  const fetchFavorites = async () => {
    try {
      const response = await api.get(`/favorites/${user.email}`);
      const favData = response.data;
      setFavorites(favData);
      fetchProperties(favData);
    } catch (err) {
      setError('Error fetching favorites.');
    }
  };

  const fetchProperties = async (favData) => {
    try {
      const response = await api.get('/properties');
      const allProperties = response.data;
      const favProperties = allProperties.filter(prop =>
        favData.some(fav => fav.propertyId === prop._id)
      );
      setProperties(favProperties);
    } catch (err) {
      setError('Error fetching properties.');
    }
  };

  const removeFavorite = async (propertyId) => {
    try {
      const response = await api.post('/favorites', { userEmail: user.email, propertyId });
      if (response.status === 200 || response.status === 201) {
        setFavorites(favorites.filter(fav => fav.propertyId !== propertyId));
        setProperties(properties.filter(prop => prop._id !== propertyId));
      } else {
        setError('Failed to remove favorite.');
      }
    } catch (err) {
      setError('Error removing favorite.');
    }
  };

  if (!user) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5">Please log in to view your favorites.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography 
            variant="h3" 
            sx={{ 
              fontWeight: 800, 
              mb: 1,
              background: 'linear-gradient(135deg, #ec4899 0%, #2563eb 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Your Favorite Properties
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {properties.length} {properties.length === 1 ? 'property' : 'properties'} saved
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}
        
        {properties.length === 0 ? (
          <Paper 
            elevation={0}
            sx={{ 
              p: 8, 
              textAlign: 'center',
              bgcolor: 'background.default',
              borderRadius: 3
            }}
          >
            <FavoriteIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2, opacity: 0.3 }} />
            <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
              No favorite properties yet
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Start exploring and save your favorite properties!
            </Typography>
            <Button
              component={Link}
              to="/properties"
              variant="contained"
              size="large"
              sx={{
                background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #1e40af 0%, #2563eb 100%)',
                }
              }}
            >
              Explore Properties
            </Button>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {properties.map((property, idx) => (
              <Grid item xs={12} sm={6} md={4} key={property._id}>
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
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <CardMedia
                      component="img"
                      height="220"
                      image={property.image || 'https://via.placeholder.com/400x220?text=Property'}
                      alt={property.title}
                      sx={{ objectFit: 'cover' }}
                    />
                    <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <Typography gutterBottom variant="h6" component="div" sx={{ fontWeight: 600 }}>
                        {property.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {property.location}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                        {property.type && (
                          <Chip label={property.type} size="small" color="primary" variant="outlined" />
                        )}
                        {property.bhk && (
                          <Chip label={`${property.bhk} BHK`} size="small" />
                        )}
                      </Box>
                      <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 700, mb: 2 }}>
                        ₹{Number(property.price || 0).toLocaleString()}
                      </Typography>
                      <Box sx={{ mt: 'auto', display: 'flex', gap: 1 }}>
                        <Button
                          component={Link}
                          to={`/property/${property._id}`}
                          variant="outlined"
                          size="small"
                          fullWidth
                          sx={{ fontWeight: 600 }}
                        >
                          View Details
                        </Button>
                        <Button
                          onClick={() => removeFavorite(property._id)}
                          variant="contained"
                          color="error"
                          size="small"
                          fullWidth
                          sx={{ fontWeight: 600 }}
                        >
                          Remove
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        )}
      </motion.div>
    </Box>
  );
}
