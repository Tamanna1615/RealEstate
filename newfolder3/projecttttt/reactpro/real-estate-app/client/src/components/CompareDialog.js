import React from 'react';
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableRow, 
  IconButton, 
  Typography,
  Box
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
// NEW: Import React Leaflet components and CSS
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// NEW: Setup for Leaflet's default icon to prevent image issues
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png')
});


export default function CompareDialog({ open, onClose, properties }) {
  if (!properties || properties.length === 0) return null;

  // Define the features to display in the comparison table
  const features = [
    { label: 'Price', key: 'price', format: (val) => `₹ ${Number(val).toLocaleString('en-IN')}` },
    { label: 'Location', key: 'location' },
    { label: 'Property Type', key: 'type' },
    { label: 'BHK', key: 'bhk' },
  ];

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        Compare Properties
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', minWidth: '150px' }}>Feature</TableCell>
              {properties.map(p => (
                <TableCell key={p.id} sx={{ textAlign: 'center' }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                    <img src={p.image} alt={p.title} width="180" style={{ borderRadius: '8px', objectFit: 'cover' }}/>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>{p.title}</Typography>
                  </Box>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {features.map(feature => (
              <TableRow key={feature.label}>
                <TableCell component="th" scope="row" sx={{ fontWeight: 'bold' }}>
                  {feature.label}
                </TableCell>
                {properties.map(p => (
                  <TableCell key={p.id} sx={{ textAlign: 'center' }}>
                    {feature.format ? feature.format(p[feature.key]) : p[feature.key]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {/* NEW: Map View Row */}
            <TableRow>
              <TableCell component="th" scope="row" sx={{ fontWeight: 'bold' }}>
                Map View
              </TableCell>
              {properties.map(p => (
                <TableCell key={p.id} sx={{ p: 1 }}>
                  {p.lat && p.lng ? (
                    <Box sx={{ height: 200, borderRadius: 2, overflow: 'hidden' }}>
                      <MapContainer center={[p.lat, p.lng]} zoom={15} style={{ height: '100%', width: '100%' }}>
                        <TileLayer
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        <Marker position={[p.lat, p.lng]}>
                          <Popup>{p.title}</Popup>
                        </Marker>
                      </MapContainer>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                      Map not available
                    </Typography>
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableBody>
        </Table>
      </DialogContent>
    </Dialog>
  );
}

