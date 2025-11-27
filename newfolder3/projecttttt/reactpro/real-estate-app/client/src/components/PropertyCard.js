import React from 'react';
import { Card, CardMedia, CardContent, Typography, CardActions, Button, Chip, IconButton, Tooltip } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion'; // <-- Import motion
import { useAuth } from '../context/AuthContext';
import AuthPromptDialog from './AuthPromptDialog';
import BuyDialog from './BuyDialog';

// Define animation variants for the card
const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
};

export default function PropertyCard({ property, onToggleFav, isFav, onToggleCompare, isComparing }) {
  const { user } = useAuth();
  const [authPromptOpen, setAuthPromptOpen] = React.useState(false);
  const [buyOpen, setBuyOpen] = React.useState(false);
  if (!property) return null;

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      whileHover={{ scale: 1.03, transition: { duration: 0.2 } }} // <-- Smooth hover effect
      layout // <-- Animates layout changes smoothly
    >
      <Card sx={{ borderRadius: 2, boxShadow:'0 6px 18px rgba(2,6,23,0.06)', height: '100%' }}>
        {property.image && <CardMedia component="img" height="180" image={property.image} alt={property.title} />}
        <CardContent>
          <Typography variant="h6">{property.title}</Typography>
          <Typography variant="body2" color="text.secondary">{property.location}</Typography>
          <Typography variant="subtitle1" sx={{ mt:1, fontWeight:700 }}>₹ {Number(property.price).toLocaleString('en-IN')}</Typography>
          <div style={{ marginTop:8 }}>
            {property.type && <Chip label={property.type} size="small" sx={{ mr:1 }} />}
            {property.bhk && <Chip label={`${property.bhk} BHK`} size="small" />}
          </div>
        </CardContent>
        <CardActions sx={{ justifyContent: 'space-between' }}>
          <div>
            <Button size="small" component={Link} to={`/property/${property._id}`}>View</Button>
            <Button size="small" onClick={()=>{ window.dispatchEvent(new CustomEvent('openChat', { detail: property })); }}>Negotiate</Button>
          </div>
          <div>
            <Tooltip title={isComparing ? 'Remove from compare' : 'Add to compare'}>
            <Button 
              size="small" 
              variant={isComparing ? "contained" : "outlined"}
              onClick={() => { if (!user) setAuthPromptOpen(true); else onToggleCompare(property._id); }}
              startIcon={<CompareArrowsIcon />}
              sx={{ mr: 1 }}
            >
              {isComparing ? 'Remove' : 'Compare'}
            </Button>
            </Tooltip>
            <Tooltip title={isFav ? 'Remove favorite' : 'Add to favorites'}>
              <IconButton onClick={() => { if (!user) setAuthPromptOpen(true); else onToggleFav(property._id); }} color={isFav ? 'error' : 'default'}>
                <FavoriteIcon />
              </IconButton>
            </Tooltip>
            <Button size="small" variant="contained" color="secondary" sx={{ ml:1 }} onClick={() => { if (!user) setAuthPromptOpen(true); else setBuyOpen(true); }}>Buy</Button>
            <AuthPromptDialog open={authPromptOpen} onClose={() => setAuthPromptOpen(false)} />
            <BuyDialog open={buyOpen} onClose={() => setBuyOpen(false)} property={property} />
          </div>
        </CardActions>
      </Card>
    </motion.div>
  );
}
