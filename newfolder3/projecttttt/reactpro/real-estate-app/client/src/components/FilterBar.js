import React from 'react';
import { 
  Box, Paper, TextField, Typography, Slider, FormControl, FormLabel, 
  FormGroup, FormControlLabel, Checkbox, RadioGroup, Radio, Button 
} from '@mui/material';

const propertyTypes = ['Apartment', 'Villa', 'Commercial', 'Plot', 'Flat', 'Studio', 'PG', 'House'];
const bhkOptions = ['1', '2', '3', '4', '5+'];
const amenitiesOptions = ['Swimming Pool', 'Gym', 'Parking', 'Garden', '24/7 Security'];
const furnishedOptions = ['Furnished', 'Semi-Furnished', 'Unfurnished'];

export default function FilterBar({ filters, setFilters, onClear }) {

  // Generic handler for checkbox groups (amenities, type)
  const handleCheckboxChange = (field, value) => {
    const currentValues = filters[field];
    const newValues = currentValues.includes(value)
      ? currentValues.filter(item => item !== value)
      : [...currentValues, value];
    setFilters(prev => ({ ...prev, page: 1, [field]: newValues }));
  };

  // Handler for BHK toggle buttons
  const handleBhkChange = (value) => {
    const currentValues = filters.bhk;
    const newValues = currentValues.includes(value)
      ? currentValues.filter(item => item !== value)
      : [...currentValues, value];
    setFilters(prev => ({ ...prev, page: 1, bhk: newValues }));
  };

  return (
    <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 2, alignItems: 'center', mb: 2 }}>
        <TextField
          label="Search by Location or Title"
          variant="outlined"
          size="small"
          fullWidth
          value={filters.q}
          onChange={(e) => setFilters(prev => ({ ...prev, page: 1, q: e.target.value }))}
        />
        <Button onClick={onClear} variant="outlined">Clear All</Button>
      </Box>

      {/* Price Range Slider */}
      <Box sx={{ mb: 2, px: 1 }}>
        <Typography gutterBottom id="price-range-slider">Price Range (₹)</Typography>
        <Slider
          value={filters.priceRange}
          onChange={(e, newValue) => setFilters(prev => ({...prev, priceRange: newValue}))}
          valueLabelDisplay="auto"
          min={0}
          max={250000}
          step={5000}
          aria-labelledby="price-range-slider"
          valueLabelFormat={(value) => `₹${(value / 1000)}k`}
        />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        {/* Property Type Checkboxes */}
        <FormControl component="fieldset">
          <FormLabel component="legend">Property Type</FormLabel>
          <FormGroup row>
            {propertyTypes.map(type => (
              <FormControlLabel
                key={type}
                control={<Checkbox checked={filters.type.includes(type)} onChange={() => handleCheckboxChange('type', type)} />}
                label={type}
              />
            ))}
          </FormGroup>
        </FormControl>

        {/* BHK Buttons */}
        <FormControl component="fieldset">
          <FormLabel component="legend">Bedrooms (BHK)</FormLabel>
          <FormGroup row>
            {bhkOptions.map(bhk => (
               <Button 
                key={bhk}
                variant={filters.bhk.includes(bhk) ? 'contained' : 'outlined'}
                onClick={() => handleBhkChange(bhk)}
                sx={{ mr: 1, mb: 1, textTransform: 'none' }}
              >
                {bhk}
              </Button>
            ))}
          </FormGroup>
        </FormControl>

        {/* Amenities Checkboxes */}
        <FormControl component="fieldset" sx={{ gridColumn: '1 / -1' }}>
          <FormLabel component="legend">Amenities</FormLabel>
          <FormGroup row>
            {amenitiesOptions.map(amenity => (
              <FormControlLabel
                key={amenity}
                control={<Checkbox checked={filters.amenities.includes(amenity)} onChange={() => handleCheckboxChange('amenities', amenity)} />}
                label={amenity}
              />
            ))}
          </FormGroup>
        </FormControl>

        {/* Furnished Status Radio Buttons */}
        <FormControl component="fieldset">
          <FormLabel component="legend">Furnishing</FormLabel>
          <RadioGroup
            row
            value={filters.furnished}
            onChange={(e) => setFilters(prev => ({ ...prev, page: 1, furnished: e.target.value }))}
          >
            {furnishedOptions.map(status => (
              <FormControlLabel key={status} value={status} control={<Radio />} label={status} />
            ))}
          </RadioGroup>
        </FormControl>
      </Box>
    </Paper>
  );
}

