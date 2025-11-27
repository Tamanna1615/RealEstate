import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';

export default function AuthPromptDialog({ open, onClose }) {
  const nav = useNavigate();

  const goToLogin = () => {
    onClose();
    nav('/login');
  };

  const goToSignup = () => {
    onClose();
    nav('/signup');
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Sign in required</DialogTitle>
      <DialogContent>
        <Typography>
          You need to be signed in to continue. Please login or create an account to access this feature.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="outlined" onClick={goToSignup}>Sign up</Button>
        <Button variant="contained" onClick={goToLogin}>Log in</Button>
      </DialogActions>
    </Dialog>
  );
}
