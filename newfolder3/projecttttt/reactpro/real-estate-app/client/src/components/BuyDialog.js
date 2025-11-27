import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Typography } from '@mui/material';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function BuyDialog({ open, onClose, property }) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleConfirm = async () => {
    if (!user) {
      // user should be prompted upstream — close dialog
      alert('Please login or signup to proceed.');
      onClose();
      return;
    }
    setLoading(true);
    try {
      const text = `Buy request: ${property.title} (id: ${property._id || property.id})\nName: ${name}\nPhone: ${phone}\nMessage: ${message}`;
      await api.post('/messages', { propertyId: property._id || property.id, to: 'admin@gmail.com', text, propertyTitle: property.title });
      alert('Purchase request sent to admin. They will contact you soon.');
      onClose();
    } catch (err) {
      console.error('Failed to send buy request', err);
      alert('Failed to send request. Try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Buy: {property?.title}</DialogTitle>
      <DialogContent>
        <Typography sx={{ mb: 1 }} variant="body2">Enter your contact details. Admin will receive this request.</Typography>
        <TextField fullWidth label="Your name" value={name} onChange={(e) => setName(e.target.value)} sx={{ mb: 2 }} />
        <TextField fullWidth label="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} sx={{ mb: 2 }} />
        <TextField fullWidth multiline rows={3} label="Message / Offer (optional)" value={message} onChange={(e) => setMessage(e.target.value)} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>Cancel</Button>
        <Button variant="contained" onClick={handleConfirm} disabled={loading || !name || !phone}>Confirm & Send</Button>
      </DialogActions>
    </Dialog>
  );
}
