import React, { useState } from 'react';
import {
  Box, Typography, Paper, Grid, TextField, Button, Alert, Snackbar
} from '@mui/material';
import { motion } from 'framer-motion';
import api from '../api';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

export default function ContactUs() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post('/contact', formData);
      setSnackbar({ open: true, message: data.message || 'Your message has been sent to admin successfully!', severity: 'success' });
      setFormData({ name: '', email: '', message: '' });
    } catch (error) {
      setSnackbar({ open: true, message: error.response?.data?.message || 'Failed to send message.', severity: 'error' });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, backgroundColor: 'background.default' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h4" gutterBottom align="center" sx={{ fontWeight: 700, color: 'primary.main' }}>
          Contact Us
        </Typography>
        <Typography variant="body1" align="center" sx={{ mb: 4, color: 'text.secondary' }}>
          Get in touch with RealEstate India. We're here to help you find your dream property.
        </Typography>

        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }}>
              <Paper elevation={3} sx={{ p: 3, borderRadius: 2, backgroundColor: 'secondary.light' }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, color: 'secondary.contrastText' }}>
                  Contact Information
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <LocationOnIcon sx={{ mr: 1, color: 'secondary.contrastText' }} />
                  <Typography variant="body1" sx={{ color: 'secondary.contrastText' }}>
                    <strong>Address:</strong> 123 Real Estate Lane, Mumbai, India
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <PhoneIcon sx={{ mr: 1, color: 'secondary.contrastText' }} />
                  <Typography variant="body1" sx={{ color: 'secondary.contrastText' }}>
                    <strong>Phone:</strong> +91 123 456 7890
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <EmailIcon sx={{ mr: 1, color: 'secondary.contrastText' }} />
                  <Typography variant="body1" sx={{ color: 'secondary.contrastText' }}>
                    <strong>Email:</strong> info@realestateindia.com
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <AccessTimeIcon sx={{ mr: 1, color: 'secondary.contrastText' }} />
                  <Typography variant="body1" sx={{ color: 'secondary.contrastText' }}>
                    <strong>Hours:</strong> Mon-Fri 9AM-6PM
                  </Typography>
                </Box>
              </Paper>
            </motion.div>
          </Grid>
          <Grid item xs={12} md={6}>
            <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }}>
              <Paper elevation={3} sx={{ p: 3, borderRadius: 2, backgroundColor: 'primary.light' }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, color: 'primary.contrastText' }}>
                  Send us a Message
                </Typography>
                <form onSubmit={handleSubmit}>
                  <TextField
                    fullWidth
                    label="Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{ mb: 2, '& .MuiOutlinedInput-root': { backgroundColor: 'background.paper' } }}
                    required
                  />
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{ mb: 2, '& .MuiOutlinedInput-root': { backgroundColor: 'background.paper' } }}
                    required
                  />
                  <TextField
                    fullWidth
                    label="Message"
                    name="message"
                    multiline
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{ mb: 2, '& .MuiOutlinedInput-root': { backgroundColor: 'background.paper' } }}
                    required
                  />
                  <Button type="submit" variant="contained" color="secondary" fullWidth sx={{ fontWeight: 600 }}>
                    Send Message
                  </Button>
                </form>
              </Paper>
            </motion.div>
          </Grid>
        </Grid>
      </motion.div>
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
