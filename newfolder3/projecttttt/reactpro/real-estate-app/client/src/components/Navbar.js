import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Menu, MenuItem, IconButton, TextField, Avatar, Tooltip, Badge, Chip } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggleButton from './ThemeToggleButton';
import AuthPromptDialog from './AuthPromptDialog';
import { motion } from 'framer-motion';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import AccountCircle from '@mui/icons-material/AccountCircle';
import DashboardIcon from '@mui/icons-material/Dashboard';
import HomeIcon from '@mui/icons-material/Home';
import ExploreIcon from '@mui/icons-material/Explore';
import { useState, useEffect } from 'react';
import api from '../api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [userMenuEl, setUserMenuEl] = useState(null);
  const [query, setQuery] = useState('');
  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [messagesCount, setMessagesCount] = useState(0);

  // Animation for the buttons
  const buttonHover = {
    scale: 1.05,
    transition: { duration: 0.2 }
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleUserMenuOpen = (event) => {
    setUserMenuEl(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setUserMenuEl(null);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (q) nav(`/properties?q=${encodeURIComponent(q)}`);
  };

  useEffect(() => {
    let mounted = true;
    const loadFavs = async () => {
      if (!user?.email) { setFavoritesCount(0); return; }
      try {
        const res = await api.get(`/favorites/${encodeURIComponent(user.email)}`);
        if (mounted) setFavoritesCount(Array.isArray(res.data) ? res.data.length : 0);
      } catch (err) {
        console.debug('Could not load favorites count', err?.message || err);
      }
    };
    loadFavs();
    return () => { mounted = false; };
  }, [user]);

  useEffect(() => {
    let mounted = true;
    const loadMessages = async () => {
      if (!user?.email || user?.role === 'admin') { setMessagesCount(0); return; }
      try {
        const res = await api.get(`/messages/user/${encodeURIComponent(user.email)}`);
        if (mounted) {
          const unreadCount = Array.isArray(res.data) ? res.data.filter(m => m.from === 'admin' && !m.read).length : 0;
          setMessagesCount(unreadCount);
        }
      } catch (err) {
        console.debug('Could not load messages count', err?.message || err);
      }
    };
    if (user) loadMessages();
    const interval = setInterval(loadMessages, 30000); // Refresh every 30s
    return () => { mounted = false; clearInterval(interval); };
  }, [user]);

  return (
    <AppBar position="sticky" elevation={4} sx={{ 
      background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
      color: 'white',
      backdropFilter: 'blur(10px)'
    }}>
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <HomeIcon sx={{ fontSize: 28 }} />
          <Typography variant="h6" sx={{ color: 'white', fontWeight: 800, letterSpacing: '-0.02em' }}>
            <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              RealEstate India
            </Link>
          </Typography>
        </Box>

        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
          <Box component="form" onSubmit={handleSearch} sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
            <TextField
              size="small"
              placeholder="Search properties, location..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{
                endAdornment: (
                  <IconButton type="submit" edge="end" aria-label="search">
                    <SearchIcon />
                  </IconButton>
                )
              }}
              sx={{ width: 280, bgcolor: 'background.default', borderRadius: 1 }}
            />
          </Box>
          {/* Static links for all users */}
          <motion.div whileHover={buttonHover}>
            <Button component={Link} to="/" startIcon={<HomeIcon />} variant="text" sx={{ color: 'white', fontWeight: 600 }}>Home</Button>
          </motion.div>
          <motion.div whileHover={buttonHover}>
            <Button component={Link} to="/properties" startIcon={<ExploreIcon />} variant="text" sx={{ color: 'white', fontWeight: 600 }}>Properties</Button>
          </motion.div>
          <motion.div whileHover={buttonHover}>
            <Button component={Link} to="/about" variant="text" sx={{ color: 'white', fontWeight: 600 }}>About</Button>
          </motion.div>
          <motion.div whileHover={buttonHover}>
            <Button component={Link} to="/contact" variant="text" sx={{ color: 'white', fontWeight: 600 }}>Contact</Button>
          </motion.div>

          {!user && (
            <>
              <motion.div whileHover={buttonHover}>
                <Button 
                  component={Link} 
                  to="/login" 
                  variant="contained" 
                  sx={{ 
                    ml: 1, 
                    bgcolor: 'white',
                    color: 'primary.main',
                    fontWeight: 600,
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.9)'
                    }
                  }}
                >
                  Login
                </Button>
              </motion.div>
              <motion.div whileHover={buttonHover}>
                <Button 
                  component={Link} 
                  to="/signup" 
                  variant="outlined" 
                  sx={{ 
                    ml: 1, 
                    borderColor: 'white', 
                    color: 'white',
                    fontWeight: 600,
                    '&:hover': {
                      borderColor: 'white',
                      bgcolor: 'rgba(255,255,255,0.1)'
                    }
                  }}
                >
                  Sign up
                </Button>
              </motion.div>
            </>
          )}

          {user && user.role === 'customer' && (
            <>
              <Tooltip title="Favorites">
                <IconButton onClick={() => nav('/favorites')} sx={{ ml: 1, color: 'white' }}>
                  <Badge badgeContent={favoritesCount} color="error">
                    {favoritesCount > 0 ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                  </Badge>
                </IconButton>
              </Tooltip>
              <Tooltip title="Inbox">
                <IconButton onClick={() => nav('/inbox')} sx={{ ml: 0.5, color: 'white' }}>
                  <Badge badgeContent={messagesCount} color="error">
                    <MailOutlineIcon />
                  </Badge>
                </IconButton>
              </Tooltip>
              <Tooltip title="Compare">
                <IconButton onClick={() => nav('/properties?compare=true')} color="inherit" sx={{ ml: 0.5 }}>
                  <CompareArrowsIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Chat">
                <IconButton onClick={() => nav('/contact')} color="inherit" sx={{ ml: 0.5 }}>
                  <ChatBubbleOutlineIcon />
                </IconButton>
              </Tooltip>
              <IconButton onClick={handleUserMenuOpen} sx={{ ml: 1 }}>
                {user.email ? <Avatar alt={user.email} sx={{ bgcolor: 'rgba(255,255,255,0.2)', border: '2px solid white' }}>{user.email[0].toUpperCase()}</Avatar> : <AccountCircle />}
              </IconButton>
              <Menu anchorEl={userMenuEl} open={Boolean(userMenuEl)} onClose={handleUserMenuClose} PaperProps={{ sx: { borderRadius: 2, mt: 1 } }}>
                <MenuItem onClick={() => { handleUserMenuClose(); nav('/favorites'); }}>
                  <FavoriteBorderIcon sx={{ mr: 1 }} /> Favorites
                </MenuItem>
                <MenuItem onClick={() => { handleUserMenuClose(); nav('/inbox'); }}>
                  <Badge badgeContent={messagesCount} color="error" sx={{ mr: 1 }}>
                    <MailOutlineIcon />
                  </Badge>
                  Inbox
                </MenuItem>
                <MenuItem onClick={() => { handleUserMenuClose(); logout(); nav('/'); }}>Logout</MenuItem>
              </Menu>
            </>
          )}

          {user && user.role === 'admin' && (
            <>
              <Tooltip title="Admin Dashboard">
                <motion.div whileHover={buttonHover}>
                  <Button component={Link} to="/admin" startIcon={<DashboardIcon />} variant="outlined" sx={{ borderColor: 'white', color: 'white', fontWeight: 600 }}>
                    Dashboard
                  </Button>
                </motion.div>
              </Tooltip>
              <Tooltip title="Inbox">
                <IconButton onClick={() => nav('/admin')} sx={{ ml: 0.5, color: 'white' }}>
                  <MailOutlineIcon />
                </IconButton>
              </Tooltip>
              <IconButton onClick={handleUserMenuOpen} sx={{ ml: 1 }}>
                <Avatar alt="Admin" sx={{ bgcolor: 'rgba(255,255,255,0.2)', border: '2px solid white', fontWeight: 700 }}>A</Avatar>
              </IconButton>
              <Menu anchorEl={userMenuEl} open={Boolean(userMenuEl)} onClose={handleUserMenuClose} PaperProps={{ sx: { borderRadius: 2, mt: 1 } }}>
                <MenuItem onClick={() => { handleUserMenuClose(); nav('/admin'); }}>
                  <DashboardIcon sx={{ mr: 1 }} /> Admin Dashboard
                </MenuItem>
                <MenuItem onClick={() => { handleUserMenuClose(); logout(); nav('/'); }}>Logout</MenuItem>
              </Menu>
            </>
          )}
        </Box>

        {/* Mobile menu */}
        <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1 }}>
          {/* Show auth buttons directly on mobile for clarity */}
          {!user && (
            <>
              <Button 
                component={Link} 
                to="/login" 
                size="small" 
                variant="contained"
                sx={{
                  bgcolor: 'white',
                  color: 'primary.main',
                  fontWeight: 600,
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.9)'
                  }
                }}
              >
                Login
              </Button>
              <Button 
                component={Link} 
                to="/signup" 
                size="small" 
                variant="outlined"
                sx={{
                  borderColor: 'white',
                  color: 'white',
                  fontWeight: 600,
                  '&:hover': {
                    borderColor: 'white',
                    bgcolor: 'rgba(255,255,255,0.1)'
                  }
                }}
              >
                Sign up
              </Button>
            </>
          )}
          {user && (
            <Button 
              onClick={() => { logout(); nav('/'); }} 
              size="small" 
              variant="contained"
              sx={{
                bgcolor: 'white',
                color: 'primary.main',
                fontWeight: 600,
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.9)'
                }
              }}
            >
              Logout
            </Button>
          )}
          <Button onClick={handleMenuOpen} sx={{ minWidth: 'auto', p: 1 }}>
            <MenuIcon />
          </Button>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem component={Link} to="/about" onClick={handleMenuClose}>About Us</MenuItem>
            <MenuItem component={Link} to="/contact" onClick={handleMenuClose}>Contact Us</MenuItem>
            {!user && (
              <>
                <MenuItem component={Link} to="/login" onClick={handleMenuClose}>Login</MenuItem>
                <MenuItem component={Link} to="/signup" onClick={handleMenuClose}>Signup</MenuItem>
              </>
            )}
            {user && user.role === 'customer' && (
              <>
                <MenuItem component={Link} to="/properties" onClick={handleMenuClose}>
                  <ExploreIcon sx={{ mr: 1 }} /> Properties
                </MenuItem>
                <MenuItem component={Link} to="/favorites" onClick={handleMenuClose}>
                  <FavoriteBorderIcon sx={{ mr: 1 }} /> Favorites
                </MenuItem>
                <MenuItem component={Link} to="/inbox" onClick={handleMenuClose}>
                  <Badge badgeContent={messagesCount} color="error" sx={{ mr: 1 }}>
                    <MailOutlineIcon />
                  </Badge>
                  Inbox
                </MenuItem>
                <MenuItem onClick={() => { logout(); nav('/'); handleMenuClose(); }}>Logout</MenuItem>
              </>
            )}
            {user && user.role === 'admin' && (
              <>
                <MenuItem component={Link} to="/admin" onClick={handleMenuClose}>
                  <DashboardIcon sx={{ mr: 1 }} /> Admin Dashboard
                </MenuItem>
                <MenuItem onClick={() => { logout(); nav('/'); handleMenuClose(); }}>Logout</MenuItem>
              </>
            )}
          </Menu>
        </Box>

        <AuthPromptDialog open={authPromptOpen} onClose={() => setAuthPromptOpen(false)} />
        <ThemeToggleButton />
      </Toolbar>
    </AppBar>
  );
}

