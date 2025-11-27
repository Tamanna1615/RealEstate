import React from 'react';
import {
  Box, Typography, Paper, Grid, Card, CardContent, Avatar
} from '@mui/material';
import { motion } from 'framer-motion';

export default function AboutUs() {
  const team = [
    { name: 'John Doe', role: 'CEO', img: 'https://via.placeholder.com/150' },
    { name: 'Jane Smith', role: 'CTO', img: 'https://via.placeholder.com/150' },
    { name: 'Mike Johnson', role: 'Lead Developer', img: 'https://via.placeholder.com/150' },
  ];

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h4" gutterBottom align="center" sx={{ fontWeight: 700 }}>
          About Us
        </Typography>
        <Typography variant="body1" align="center" sx={{ mb: 4, color: 'text.secondary' }}>
          Welcome to RealEstate India, your trusted partner in finding the perfect home across India.
        </Typography>

        <Paper elevation={3} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
            Our Mission
          </Typography>
          <Typography variant="body1" sx={{ mb: 2 }}>
            At RealEstate India, we strive to make property searching seamless and transparent. Our platform connects buyers, sellers, and renters with properties that match their needs, using advanced technology and personalized services.
          </Typography>
          <Typography variant="body1">
            Whether you're looking for a cozy apartment in Mumbai or a spacious villa in Bangalore, we're here to help you every step of the way.
          </Typography>
        </Paper>

        <Typography variant="h5" gutterBottom align="center" sx={{ fontWeight: 600 }}>
          Meet Our Team
        </Typography>
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {team.map((member, index) => (
            <Grid item xs={12} sm={4} key={index}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.3 }}
              >
                <Card sx={{ textAlign: 'center', borderRadius: 2 }}>
                  <CardContent>
                    <Avatar src={member.img} sx={{ width: 80, height: 80, mx: 'auto', mb: 2 }} />
                    <Typography variant="h6">{member.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{member.role}</Typography>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </motion.div>
    </Box>
  );
}
