import React, { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Slider,
  Box,
  Card,
  CardContent,
  CardMedia,
  Button,
} from '@mui/material';

// Mock data for demonstration
const mockProperties = [
  { id: 1, type: 'Apartment', location: 'New York', price: 500000, beds: 2, baths: 1, area: '1,200 sqft', amenities: ['Gym', 'Pool'], image: 'https://placehold.co/400x250/F5F5F5/4B5563?text=Apartment+1', date: '2024-01-15T12:00:00Z' },
  { id: 2, type: 'Villa', location: 'Los Angeles', price: 1500000, beds: 4, baths: 3, area: '4,500 sqft', amenities: ['Pool', 'Garden'], image: 'https://placehold.co/400x250/F5F5F5/4B5563?text=Villa+1', date: '2024-03-20T12:00:00Z' },
  { id: 3, type: 'Apartment', location: 'New York', price: 750000, beds: 3, baths: 2, area: '1,800 sqft', amenities: ['Balcony'], image: 'https://placehold.co/400x250/F5F5F5/4B5563?text=Apartment+2', date: '2024-02-10T12:00:00Z' },
  { id: 4, type: 'Plot', location: 'Chicago', price: 200000, beds: 0, baths: 0, area: '10,000 sqft', amenities: ['Utilities Ready'], image: 'https://placehold.co/400x250/F5F5F5/4B5563?text=Plot+1', date: '2024-04-05T12:00:00Z' },
  { id: 5, type: 'Apartment', location: 'Los Angeles', price: 600000, beds: 2, baths: 2, area: '1,500 sqft', amenities: ['Parking'], image: 'https://placehold.co/400x250/F5F5F5/4B5563?text=Apartment+3', date: '2024-04-25T12:00:00Z' },
  { id: 6, type: 'Villa', location: 'Miami', price: 2100000, beds: 5, baths: 4, area: '6,000 sqft', amenities: ['Pool', 'Gym', 'Ocean View'], image: 'https://placehold.co/400x250/F5F5F5/4B5563?text=Villa+2', date: '2024-01-01T12:00:00Z' },
  { id: 7, type: 'Apartment', location: 'Chicago', price: 450000, beds: 1, baths: 1, area: '900 sqft', amenities: ['Laundry'], image: 'https://placehold.co/400x250/F5F5F5/4B5563?text=Apartment+4', date: '2024-05-01T12:00:00Z' },
  { id: 8, type: 'Villa', location: 'New York', price: 1800000, beds: 4, baths: 3, area: '5,000 sqft', amenities: ['Garden', 'Fireplace'], image: 'https://placehold.co/400x250/F5F5F5/4B5563?text=Villa+3', date: '2024-05-10T12:00:00Z' },
];

export default function PropertySearch() {
  const [filters, setFilters] = useState({
    location: '',
    type: '',
    priceRange: [0, 2500000],
  });
  const [sort, setSort] = useState('newest');
  const [filteredProperties, setFilteredProperties] = useState(mockProperties);
  const [selectedProperties, setSelectedProperties] = useState([]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters(prevFilters => ({ ...prevFilters, [name]: value }));
  };

  const handlePriceChange = (event, newValue) => {
    setFilters(prevFilters => ({ ...prevFilters, priceRange: newValue }));
  };

  const handleSortChange = (event) => {
    setSort(event.target.value);
  };

  const handleSelectForCompare = (property) => {
    const isSelected = selectedProperties.some(p => p.id === property.id);
    if (isSelected) {
      setSelectedProperties(selectedProperties.filter(p => p.id !== property.id));
    } else {
      if (selectedProperties.length < 3) {
        setSelectedProperties([...selectedProperties, property]);
      }
    }
  };

  const handleClearCompare = () => {
    setSelectedProperties([]);
  };

  useEffect(() => {
    let result = [...mockProperties];

    // Apply filters
    if (filters.location) {
      result = result.filter(property =>
        property.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    if (filters.type) {
      result = result.filter(property => property.type === filters.type);
    }

    result = result.filter(property =>
      property.price >= filters.priceRange[0] && property.price <= filters.priceRange[1]
    );

    // Apply sorting
    if (sort === 'priceLowToHigh') {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === 'priceHighToLow') {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === 'newest') {
      result.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    setFilteredProperties(result);
  }, [filters, sort]);

  return (
    <Box sx={{ p: 4, mx: 'auto', maxWidth: 1200 }}>
      <Typography variant="h4" gutterBottom>Find Your Dream Property</Typography>
      
      <Paper sx={{ p: 3, mb: 4, borderRadius: '12px' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              label="Location"
              name="location"
              fullWidth
              value={filters.location}
              onChange={handleFilterChange}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth>
              <InputLabel id="property-type-label">Property Type</InputLabel>
              <Select
                labelId="property-type-label"
                label="Property Type"
                name="type"
                value={filters.type}
                onChange={handleFilterChange}
              >
                <MenuItem value="">Any</MenuItem>
                <MenuItem value="Apartment">Apartment</MenuItem>
                <MenuItem value="Villa">Villa</MenuItem>
                <MenuItem value="Plot">Plot</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Typography gutterBottom>Price Range</Typography>
            <Slider
              getAriaLabel={() => 'Price range'}
              value={filters.priceRange}
              onChange={handlePriceChange}
              valueLabelDisplay="auto"
              min={0}
              max={2500000}
              step={50000}
              marks={[{ value: 0, label: '$0' }, { value: 2500000, label: '$2.5M' }]}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth>
              <InputLabel id="sort-label">Sort By</InputLabel>
              <Select
                labelId="sort-label"
                label="Sort By"
                value={sort}
                onChange={handleSortChange}
              >
                <MenuItem value="newest">Newest First</MenuItem>
                <MenuItem value="priceLowToHigh">Price (Low to High)</MenuItem>
                <MenuItem value="priceHighToLow">Price (High to Low)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {selectedProperties.length > 0 && (
        <Paper sx={{ p: 3, mb: 4, borderRadius: '12px' }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h5">Comparison ({selectedProperties.length}/3)</Typography>
            <Button variant="outlined" color="primary" onClick={handleClearCompare}>
              Clear Comparison
            </Button>
          </Box>
          <Grid container spacing={2}>
            {selectedProperties.map(property => (
              <Grid item key={`compare-${property.id}`} xs={12} sm={4}>
                <Card sx={{ p: 2, borderRadius: '12px' }}>
                  <Typography variant="h6">{property.type} in {property.location}</Typography>
                  <Typography variant="body1">
                    **Price:** ${property.price.toLocaleString()}
                  </Typography>
                  <Typography variant="body2">
                    **Area:** {property.area}
                  </Typography>
                  <Typography variant="body2">
                    **Beds/Baths:** {property.beds} Beds | {property.baths} Baths
                  </Typography>
                  <Typography variant="body2">
                    **Amenities:** {property.amenities.join(', ')}
                  </Typography>
                  <Button 
                    variant="contained" 
                    color="secondary" 
                    size="small" 
                    sx={{ mt: 2 }}
                    onClick={() => handleSelectForCompare(property)}
                  >
                    Remove
                  </Button>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>
      )}

      <Grid container spacing={4}>
        {filteredProperties.length > 0 ? (
          filteredProperties.map((property) => (
            <Grid item key={property.id} xs={12} sm={6} md={4}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: '12px' }}>
                <CardMedia
                  component="img"
                  height="200"
                  image={property.image}
                  alt={property.type}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography gutterBottom variant="h6" component="div">
                    {property.type} in {property.location}
                  </Typography>
                  <Typography variant="h5" color="primary">
                    ${property.price.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {property.beds} Beds | {property.baths} Baths | {property.area}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Amenities: {property.amenities.join(', ')}
                  </Typography>
                  <Button 
                    variant={selectedProperties.some(p => p.id === property.id) ? "contained" : "outlined"}
                    color="primary" 
                    sx={{ mt: 2 }}
                    onClick={() => handleSelectForCompare(property)}
                  >
                    {selectedProperties.some(p => p.id === property.id) ? "Remove from Compare" : "Select for Compare"}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : (
          <Grid item xs={12}>
            <Typography variant="h6" align="center" color="text.secondary">No properties found matching your criteria.</Typography>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
