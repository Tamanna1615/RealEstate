import React from 'react';
import { Box, Typography, Link, IconButton } from '@mui/material';
import { Facebook, Twitter, Instagram, LinkedIn } from '@mui/icons-material';

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        mt: 8,
        py: 6,
        px: 4,
        backgroundColor: '#0ea5a4',
        color: '#fff',
        textAlign: 'center',
      }}
    >
      <Typography variant="h6" sx={{ mb: 2 }}>
        Real Estate Finder
      </Typography>
      <Typography sx={{ mb: 2, maxWidth: 600, margin: '0 auto' }}>
        Discover your dream home across India. Search, compare, and contact sellers directly.
      </Typography>

      <Box sx={{ mb: 2 }}>
        <IconButton href="#" target="_blank" sx={{ color: '#fff' }}>
          <Facebook />
        </IconButton>
        <IconButton href="#" target="_blank" sx={{ color: '#fff' }}>
          <Twitter />
        </IconButton>
        <IconButton href="#" target="_blank" sx={{ color: '#fff' }}>
          <Instagram />
        </IconButton>
        <IconButton href="#" target="_blank" sx={{ color: '#fff' }}>
          <LinkedIn />
        </IconButton>
      </Box>

      <Typography variant="body2" sx={{ mt: 2 }}>
        &copy; {new Date().getFullYear()} Real Estate Finder. All rights reserved.
      </Typography>
    </Box>
  );
}
