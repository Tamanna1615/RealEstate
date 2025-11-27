import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, TextField, Button, Stack, Avatar, Divider, Alert, CircularProgress
} from '@mui/material';
import { motion } from 'framer-motion';
import SendIcon from '@mui/icons-material/Send';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import api from '../api';

export default function Inbox() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.email) {
      loadMessages();
      const interval = setInterval(loadMessages, 5000); // Refresh every 5s
      return () => clearInterval(interval);
    }
  }, [user]);

  const loadMessages = async () => {
    if (!user?.email) return;
    try {
      const response = await api.get(`/messages/user/${encodeURIComponent(user.email)}`);
      setMessages(response.data || []);
      setError('');
    } catch (err) {
      console.error('Error loading messages:', err);
      setError('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !user?.email) return;
    setSending(true);
    try {
      await api.post('/messages', {
        propertyId: '',
        text: newMessage,
        propertyTitle: 'General Inquiry'
      });
      setNewMessage('');
      await loadMessages();
    } catch (err) {
      console.error('Error sending message:', err);
      setError('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (user.role === 'admin') {
    return <Navigate to="/admin" />;
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 900, mx: 'auto' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, mb: 3, background: 'linear-gradient(135deg, #2563eb 0%, #ec4899 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Your Inbox
        </Typography>
        <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
          Chat with our admin team. All your messages are sent directly to admin.
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Paper elevation={3} sx={{ p: 3, borderRadius: 3, mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Messages</Typography>
          <Divider sx={{ mb: 2 }} />
          
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : messages.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary">
                No messages yet. Start a conversation with admin!
              </Typography>
            </Box>
          ) : (
            <Box sx={{ maxHeight: '500px', overflowY: 'auto', mb: 2 }}>
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: msg.from === 'admin' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      gap: 2,
                      mb: 2,
                      flexDirection: msg.from === 'admin' ? 'row' : 'row-reverse',
                      alignItems: 'flex-start'
                    }}
                  >
                    <Avatar
                      sx={{
                        bgcolor: msg.from === 'admin' ? 'primary.main' : 'secondary.main',
                        width: 40,
                        height: 40
                      }}
                    >
                      {msg.from === 'admin' ? 'A' : user.email[0].toUpperCase()}
                    </Avatar>
                    <Box
                      sx={{
                        flex: 1,
                        bgcolor: msg.from === 'admin' ? 'primary.light' : 'secondary.light',
                        p: 2,
                        borderRadius: 2,
                        maxWidth: '70%'
                      }}
                    >
                      <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                        {msg.from === 'admin' ? 'Admin' : 'You'}
                      </Typography>
                      <Typography variant="body2">{msg.text}</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                        {new Date(msg.createdAt).toLocaleString()}
                      </Typography>
                    </Box>
                  </Box>
                </motion.div>
              ))}
            </Box>
          )}

          <Divider sx={{ my: 2 }} />
          
          <Stack direction="row" spacing={1}>
            <TextField
              fullWidth
              placeholder="Type your message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              disabled={sending}
              multiline
              maxRows={3}
            />
            <Button
              variant="contained"
              onClick={sendMessage}
              disabled={!newMessage.trim() || sending}
              startIcon={sending ? <CircularProgress size={20} /> : <SendIcon />}
              sx={{ minWidth: 120 }}
            >
              {sending ? 'Sending' : 'Send'}
            </Button>
          </Stack>
        </Paper>
      </motion.div>
    </Box>
  );
}


