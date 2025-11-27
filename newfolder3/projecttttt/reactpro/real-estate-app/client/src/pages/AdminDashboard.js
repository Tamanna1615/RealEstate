import React, { useState, useEffect } from 'react';
import { Box, Typography, Grid, Paper, List, ListItemButton, ListItemText, Divider, Avatar, Button, TextField, Stack, IconButton, Card, CardContent, Chip, Alert } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import HomeIcon from '@mui/icons-material/Home';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MessageIcon from '@mui/icons-material/Message';
import AdminPanel from '../components/AdminPanel';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api';

// Admin dashboard: shows analytics, inbox (conversations), and admin panel

export default function AdminDashboard() {
  const { user } = useAuth();
  // State to manage property data fetched from API
  const [properties, setProperties] = useState([]);
  const [analytics, setAnalytics] = useState({ propertiesCount: 0, usersCount: 0, messagesCount: 0, favoritesCount: 0 });
  const [conversations, setConversations] = useState({});
  const [selectedUser, setSelectedUser] = useState(null);
  const [replyText, setReplyText] = useState('');

  const handleSendReply = async () => {
    if (!replyText.trim() || !selectedUser) return;
    try {
      await api.post('/messages', { propertyId: '', to: selectedUser, text: replyText, propertyTitle: '' });
      setReplyText('');
      // refresh conversations
      const convRes = await api.get('/admin/messages');
      setConversations(convRes.data || {});
    } catch (err) {
      console.error('Failed to send reply:', err);
      alert('Failed to send reply');
    }
  };

  // CRUD functions that modify the local state
  // Load properties + analytics + inbox on mount
  useEffect(() => {
    const load = async () => {
      try {
        const [propsRes, analyticsRes, convRes] = await Promise.all([
          api.get('/properties'),
          api.get('/admin/analytics'),
          api.get('/admin/messages').catch(() => ({ data: {} }))
        ]);
        setProperties(propsRes.data || []);
        setAnalytics(analyticsRes.data || analytics);
        setConversations(convRes.data || {});
      } catch (err) {
        console.error('Failed to load admin data:', err);
      }
    };
    load();
  }, []);

  const addProperty = (newProperty) => {
    setProperties(prev => [...prev, newProperty]);
  };

  const updateProperty = (updatedProperty) => {
    setProperties(prev => prev.map(p => (p._id === updatedProperty._id || p.id === updatedProperty.id) ? updatedProperty : p));
  };

  const deleteProperty = (id) => {
    setProperties(prev => prev.filter(p => p._id !== id && p.id !== id));
  };

  // IMPORTANT: Protect this route so only admins can access it
  if (!user || user.role !== 'admin') {
    // If not an admin, redirect to the home page
    return <Navigate to="/" />;
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
          <DashboardIcon sx={{ fontSize: 40, color: 'primary.main' }} />
          <Typography variant="h3" sx={{ fontWeight: 800, background: 'linear-gradient(135deg, #2563eb 0%, #ec4899 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Admin Dashboard
          </Typography>
        </Box>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
              <Card sx={{ background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)', color: 'white' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 700 }}>{analytics.propertiesCount}</Typography>
                      <Typography variant="body2">Properties</Typography>
                    </Box>
                    <HomeIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                  </Box>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
              <Card sx={{ background: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)', color: 'white' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 700 }}>{analytics.usersCount}</Typography>
                      <Typography variant="body2">Users</Typography>
                    </Box>
                    <PeopleIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                  </Box>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
              <Card sx={{ background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)', color: 'white' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 700 }}>{analytics.messagesCount}</Typography>
                      <Typography variant="body2">Messages</Typography>
                    </Box>
                    <MessageIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                  </Box>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
              <Card sx={{ background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)', color: 'white' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 700 }}>{analytics.favoritesCount}</Typography>
                      <Typography variant="body2">Favorites</Typography>
                    </Box>
                    <FavoriteIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                  </Box>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, mb: 2, borderRadius: 3, boxShadow: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Site Analytics</Typography>
                <Button size="small" variant="outlined" onClick={async () => {
                  try {
                    const [analyticsRes, convRes] = await Promise.all([
                      api.get('/admin/analytics'),
                      api.get('/admin/messages').catch(() => ({ data: {} }))
                    ]);
                    setAnalytics(analyticsRes.data || analytics);
                    setConversations(convRes.data || {});
                  } catch (err) { console.error(err); }
                }}>Refresh</Button>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Stack spacing={1}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography>Properties:</Typography>
                  <Chip label={analytics.propertiesCount} color="primary" size="small" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography>Users:</Typography>
                  <Chip label={analytics.usersCount} color="secondary" size="small" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography>Messages:</Typography>
                  <Chip label={analytics.messagesCount} color="success" size="small" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography>Favorites:</Typography>
                  <Chip label={analytics.favoritesCount} color="warning" size="small" />
                </Box>
              </Stack>
            </Paper>

            <Paper sx={{ p: 2, borderRadius: 3, boxShadow: 3, maxHeight: '600px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Inbox</Typography>
              <Divider sx={{ mb: 2 }} />
              <List sx={{ flex: 1, overflowY: 'auto' }}>
                {Object.keys(conversations).length === 0 && (
                  <ListItemButton disabled>
                    <ListItemText primary="No conversations yet" secondary="Messages from users will appear here" />
                  </ListItemButton>
                )}
                {Object.keys(conversations).map((email) => (
                  <ListItemButton 
                    key={email} 
                    selected={selectedUser === email} 
                    onClick={() => setSelectedUser(email)}
                    sx={{ 
                      borderRadius: 2, 
                      mb: 0.5,
                      '&.Mui-selected': { 
                        bgcolor: 'primary.light',
                        '&:hover': { bgcolor: 'primary.light' }
                      }
                    }}
                  >
                    <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>{email[0]?.toUpperCase()}</Avatar>
                    <ListItemText 
                      primary={email} 
                      secondary={`${conversations[email].length} messages`}
                      primaryTypographyProps={{ fontWeight: selectedUser === email ? 600 : 400 }}
                    />
                  </ListItemButton>
                ))}
              </List>
            </Paper>
        </Grid>

          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3, mb: 2, borderRadius: 3, boxShadow: 3, minHeight: '400px' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Selected Conversation</Typography>
              <Divider sx={{ mb: 2 }} />
              {!selectedUser && (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <MessageIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                  <Typography color="text.secondary">Select a conversation to view messages.</Typography>
                </Box>
              )}
              {selectedUser && (
                <Box>
                  <Box sx={{ mb: 2, p: 2, bgcolor: 'primary.light', borderRadius: 2 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Conversation with: {selectedUser}</Typography>
                  </Box>
                  <Box sx={{ maxHeight: '400px', overflowY: 'auto', mb: 2 }}>
                    {conversations[selectedUser].map((m, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Box 
                          sx={{ 
                            mb: 2, 
                            p: 2, 
                            bgcolor: m.from === 'admin' ? 'primary.light' : 'grey.100', 
                            borderRadius: 2,
                            ml: m.from === 'admin' ? 0 : '20%',
                            mr: m.from === 'admin' ? '20%' : 0
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Avatar sx={{ width: 24, height: 24, bgcolor: m.from === 'admin' ? 'primary.dark' : 'secondary.main', fontSize: 12 }}>
                              {m.from === 'admin' ? 'A' : selectedUser[0]?.toUpperCase()}
                            </Avatar>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>{m.from === 'admin' ? 'Admin' : selectedUser}</Typography>
                          </Box>
                          <Typography variant="body2">{m.text}</Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                            {new Date(m.createdAt).toLocaleString()}
                          </Typography>
                        </Box>
                      </motion.div>
                    ))}
                  </Box>

                  <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                    <TextField
                      fullWidth
                      placeholder={`Reply to ${selectedUser}...`}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      size="small"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendReply();
                        }
                      }}
                    />
                    <IconButton 
                      color="primary" 
                      onClick={handleSendReply}
                      disabled={!replyText.trim()}
                      sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' } }}
                    >
                      <SendIcon />
                    </IconButton>
                  </Stack>
                </Box>
              )}
            </Paper>

          <AdminPanel
            properties={properties}
            onAdd={addProperty}
            onUpdate={updateProperty}
            onDelete={deleteProperty}
          />
          </Grid>
        </Grid>
      </motion.div>
    </Box>
  );
}
