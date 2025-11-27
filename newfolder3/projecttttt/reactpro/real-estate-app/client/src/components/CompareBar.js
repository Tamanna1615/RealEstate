import React from 'react';
import { Paper, Box, Typography, Button, Avatar, IconButton, Slide } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

export default function CompareBar({ items, onCompare, onClear, onRemove }) {
  return (
    <Slide direction="up" in={items.length > 0}>
      <Paper 
        elevation={4}
        sx={{ 
          position: 'fixed', 
          bottom: 0, 
          left: 0, 
          right: 0, 
          p: 2, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          zIndex: 1200, // Ensure it's above other content
          borderTop: '1px solid #ddd'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Typography variant="h6" sx={{ mr: 2 }}>Compare Properties ({items.length}/3)</Typography>
          {items.map(item => (
            <Box key={item.id} sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 1, border: '1px solid #eee', p: 1, borderRadius: 2 }}>
              <Avatar src={item.image} variant="rounded" />
              <Typography variant="body2" sx={{ maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {item.title}
              </Typography>
              <IconButton 
                size="small" 
                onClick={() => onRemove(item.id)}
                sx={{ 
                  position: 'absolute', 
                  top: -10, 
                  right: -10, 
                  background: 'white', 
                  border: '1px solid #ddd',
                  '&:hover': { background: '#f5f5f5' }
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          ))}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Button 
            variant="contained" 
            onClick={onCompare} 
            disabled={items.length < 2}
            sx={{ mr: 2 }}
          >
            Compare Now
          </Button>
          <Button onClick={onClear}>Clear All</Button>
        </Box>
      </Paper>
    </Slide>
  );
}
