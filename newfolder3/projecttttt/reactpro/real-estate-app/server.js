const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const cors = require('cors'); // Required to allow requests from your React app
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const port = 5000;

const JWT_SECRET = process.env.JWT_SECRET || 'replace_this_with_a_secure_secret';

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/', {
  dbName: 'real-estate-app'
}).then(() => {
  console.log('Connected to MongoDB');
}).catch(err => {
  console.error('MongoDB connection error:', err);
});

// Define schemas
const loginSchema = new mongoose.Schema({
  email: String,
  password: String,
  timestamp: Date
});

const userSchema = new mongoose.Schema({
  email: String,
  password: String,
  role: { type: String, default: 'customer' },
  createdAt: { type: Date, default: Date.now }
});

const propertySchema = new mongoose.Schema({
  title: String,
  location: String,
  price: Number,
  type: String,
  bhk: Number,
  image: String,
  lat: Number,
  lng: Number,
  datePosted: Date,
  furnished: String,
  amenities: [String]
});

const favoriteSchema = new mongoose.Schema({
  userEmail: String,
  propertyId: String,
  createdAt: { type: Date, default: Date.now }
});

const messageSchema = new mongoose.Schema({
  propertyId: String,
  from: String, // 'admin' or user email
  to: String, // recipient email
  text: String,
  createdAt: { type: Date, default: Date.now },
  propertyTitle: String
});

const contactSchema = new mongoose.Schema({
  name: String,
  email: String,
  message: String,
  createdAt: { type: Date, default: Date.now }
});

const Login = mongoose.model('Login', loginSchema);
const User = mongoose.model('User', userSchema);
const Property = mongoose.model('Property', propertySchema);
const Favorite = mongoose.model('Favorite', favoriteSchema);
const Message = mongoose.model('Message', messageSchema);
const Contact = mongoose.model('Contact', contactSchema);

app.use(cors());
app.use(bodyParser.json());

// --- Auth helpers/middleware ---
const authenticate = async (req, res, next) => {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ message: 'Unauthorized' });
    const token = auth.split(' ')[1];
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = payload;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

const adminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden: admin only' });
    next();
};

// Seed admin user on startup
const seedAdmin = async () => {
    try {
        const adminEmail = 'admin@gmail.com';
        const adminPassword = 'admin123';
        const existing = await User.findOne({ email: adminEmail });
        
        if (!existing) {
            // Create new admin user
            const hashed = await bcrypt.hash(adminPassword, 10);
            const adminUser = new User({ email: adminEmail, password: hashed, role: 'admin' });
            await adminUser.save();
            console.log('✅ Created admin user:', adminEmail);
        } else {
            // Update existing admin user to ensure correct password and role
            const hashed = await bcrypt.hash(adminPassword, 10);
            existing.password = hashed;
            existing.role = 'admin';
            await existing.save();
            console.log('✅ Updated admin user:', adminEmail);
        }
    } catch (err) {
        console.error('❌ Error seeding admin user:', err);
    }
};

// run seeding after mongoose connects
mongoose.connection.once('open', () => {
    console.log('MongoDB connected. Seeding admin user...');
    seedAdmin();
});

// Also add a manual endpoint to reset admin password (for development)
app.post('/api/admin/reset-password', async (req, res) => {
    try {
        const adminEmail = 'admin@gmail.com';
        const adminPassword = 'admin123';
        const hashed = await bcrypt.hash(adminPassword, 10);
        
        const admin = await User.findOneAndUpdate(
            { email: adminEmail },
            { password: hashed, role: 'admin' },
            { upsert: true, new: true }
        );
        
        res.status(200).json({ 
            message: 'Admin password reset successfully!',
            credentials: {
                email: adminEmail,
                password: adminPassword
            }
        });
    } catch (err) {
        console.error('Error resetting admin password:', err);
        res.status(500).json({ message: 'Failed to reset admin password.' });
    }
});

const filePath = path.join(__dirname, 'logins.json');

// POST endpoint to handle login data
app.post('/api/save-login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
    }

    const newLogin = new Login({
        email,
        password,
        timestamp: new Date()
    });

    try {
        await newLogin.save();
        res.status(200).json({ message: 'Login data saved successfully!' });
    } catch (err) {
        console.error('Error saving to MongoDB:', err);
        res.status(500).json({ message: 'Failed to save login data.' });
    }
});

// POST endpoint for user signup
app.post('/api/signup', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
    }

    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User with this email already exists.' });
        }

        const hashed = await bcrypt.hash(password, 10);
        const newUser = new User({ email, password: hashed });
        await newUser.save();

        // return token + user
        const token = jwt.sign({ email: newUser.email, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({ message: 'User registered successfully!', token, user: { email: newUser.email, role: newUser.role } });
    } catch (err) {
        console.error('Error registering user:', err);
        res.status(500).json({ message: 'Failed to register user.' });
    }
});

// POST endpoint for user login
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
    }

    try {
        const user = await User.findOne({ email });
        if (!user) {
            console.log('Login attempt failed: User not found -', email);
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const ok = await bcrypt.compare(password, user.password);
        if (!ok) {
            console.log('Login attempt failed: Invalid password for -', email);
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const token = jwt.sign({ email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        console.log('✅ Login successful:', email, 'Role:', user.role);
        res.status(200).json({ user: { email: user.email, role: user.role }, token });
    } catch (err) {
        console.error('Error logging in:', err);
        res.status(500).json({ message: 'Failed to login.' });
    }
});

// GET endpoint to fetch all properties
app.get('/api/properties', async (req, res) => {
    try {
        const properties = await Property.find();
        res.status(200).json(properties);
    } catch (err) {
        console.error('Error fetching properties:', err);
        res.status(500).json({ message: 'Failed to fetch properties.' });
    }
});

// GET endpoint to fetch a single property by ID
app.get('/api/properties/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const property = await Property.findById(id);
        if (!property) {
            return res.status(404).json({ message: 'Property not found.' });
        }
        res.status(200).json(property);
    } catch (err) {
        console.error('Error fetching property:', err);
        res.status(500).json({ message: 'Failed to fetch property.' });
    }
});

// POST endpoint to add a new property (admin only)
app.post('/api/properties', authenticate, adminOnly, async (req, res) => {
    const { title, location, price, type, bhk, image, lat, lng, datePosted, furnished, amenities } = req.body;
        try {
                const newProperty = new Property({
                        title,
                        location,
                        price,
                        type,
                        bhk,
                        image,
                        lat,
                        lng,
                        datePosted: datePosted ? new Date(datePosted) : new Date(),
                        furnished,
                        amenities: amenities || []
                });
                await newProperty.save();
                res.status(201).json({ message: 'Property added successfully!', property: newProperty });
        } catch (err) {
                console.error('Error adding property:', err);
                res.status(500).json({ message: 'Failed to add property.' });
        }
});

// PUT endpoint to update a property (admin only)
app.put('/api/properties/:id', authenticate, adminOnly, async (req, res) => {
    const { id } = req.params;
    try {
        const updated = await Property.findByIdAndUpdate(id, req.body, { new: true });
        if (!updated) return res.status(404).json({ message: 'Property not found.' });
        res.status(200).json({ message: 'Property updated.', property: updated });
    } catch (err) {
        console.error('Error updating property:', err);
        res.status(500).json({ message: 'Failed to update property.' });
    }
});

// DELETE endpoint to remove a property (admin only)
app.delete('/api/properties/:id', authenticate, adminOnly, async (req, res) => {
    const { id } = req.params;
    try {
        const deleted = await Property.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ message: 'Property not found.' });
        res.status(200).json({ message: 'Property deleted.' });
    } catch (err) {
        console.error('Error deleting property:', err);
        res.status(500).json({ message: 'Failed to delete property.' });
    }
});

// GET endpoint to fetch user favorites
app.get('/api/favorites/:userEmail', async (req, res) => {
    const { userEmail } = req.params;
    try {
        const favorites = await Favorite.find({ userEmail });
        res.status(200).json(favorites);
    } catch (err) {
        console.error('Error fetching favorites:', err);
        res.status(500).json({ message: 'Failed to fetch favorites.' });
    }
});

// POST endpoint to add/remove favorite
app.post('/api/favorites', authenticate, async (req, res) => {
    const { userEmail, propertyId } = req.body;
    // prefer token's email
    const email = req.user?.email || userEmail;
    if (!email || !propertyId) {
        return res.status(400).json({ message: 'userEmail and propertyId are required.' });
    }
    try {
        const existingFav = await Favorite.findOne({ userEmail: email, propertyId });
        if (existingFav) {
            await Favorite.deleteOne({ userEmail: email, propertyId });
            res.status(200).json({ message: 'Favorite removed.' });
        } else {
            const newFav = new Favorite({ userEmail: email, propertyId });
            await newFav.save();
            res.status(201).json({ message: 'Favorite added.' });
        }
    } catch (err) {
        console.error('Error toggling favorite:', err);
        res.status(500).json({ message: 'Failed to toggle favorite.' });
    }
});

// GET endpoint to fetch messages for a property
app.get('/api/messages/:propertyId', async (req, res) => {
    const { propertyId } = req.params;
    try {
        const messages = await Message.find({ propertyId }).sort({ createdAt: 1 });
        res.status(200).json(messages);
    } catch (err) {
        console.error('Error fetching messages:', err);
        res.status(500).json({ message: 'Failed to fetch messages.' });
    }
});

// Admin-only: analytics (counts)
app.get('/api/admin/analytics', authenticate, adminOnly, async (req, res) => {
    try {
        const propertiesCount = await Property.countDocuments();
        const usersCount = await User.countDocuments();
        const messagesCount = await Message.countDocuments();
        const favoritesCount = await Favorite.countDocuments();
        res.status(200).json({ propertiesCount, usersCount, messagesCount, favoritesCount });
    } catch (err) {
        console.error('Error fetching analytics:', err);
        res.status(500).json({ message: 'Failed to fetch analytics.' });
    }
});

// Admin-only: fetch all conversations grouped by user
app.get('/api/admin/messages', authenticate, adminOnly, async (req, res) => {
    try {
        const all = await Message.find().sort({ createdAt: 1 });
        // group by user (other than admin)
        const grouped = {};
        all.forEach(msg => {
            const other = msg.from === 'admin' ? msg.to : msg.from;
            if (!grouped[other]) grouped[other] = [];
            grouped[other].push(msg);
        });
        res.status(200).json(grouped);
    } catch (err) {
        console.error('Error fetching admin messages:', err);
        res.status(500).json({ message: 'Failed to fetch admin messages.' });
    }
});

// POST endpoint to send a message - ALL messages go to admin
app.post('/api/messages', async (req, res) => {
    const { propertyId, from, to, text, propertyTitle } = req.body;
    if (!text) {
        return res.status(400).json({ message: 'text is required.' });
    }
    try {
        // If request includes Authorization, we accept that as sender
        let sender = from || 'guest';
        let recipient = 'admin@gmail.com'; // Always send to admin
        try {
          const auth = req.headers.authorization;
          if (auth && auth.startsWith('Bearer ')) {
            const token = auth.split(' ')[1];
            const payload = jwt.verify(token, JWT_SECRET);
            sender = payload.role === 'admin' ? 'admin' : payload.email;
            // If admin is sending, use the 'to' field, otherwise always send to admin
            if (payload.role === 'admin' && to) {
              recipient = to;
            }
          }
        } catch {}

        const newMessage = new Message({ 
          propertyId: propertyId || '', 
          from: sender, 
          to: recipient, 
          text, 
          propertyTitle: propertyTitle || '' 
        });
        await newMessage.save();
        res.status(201).json({ message: 'Message sent.' });
    } catch (err) {
        console.error('Error sending message:', err);
        res.status(500).json({ message: 'Failed to send message.' });
    }
});

// POST endpoint for contact form - sends to admin
app.post('/api/contact', async (req, res) => {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
        return res.status(400).json({ message: 'Name, email, and message are required.' });
    }
    try {
        // Save to Contact collection
        const newContact = new Contact({ name, email, message });
        await newContact.save();
        
        // Also create a message to admin
        const adminMessage = new Message({
            propertyId: '',
            from: email,
            to: 'admin@gmail.com',
            text: `Contact Form: ${name} (${email}) - ${message}`,
            propertyTitle: 'Contact Form Submission'
        });
        await adminMessage.save();
        
        res.status(201).json({ message: 'Your message has been sent to admin successfully!' });
    } catch (err) {
        console.error('Error saving contact:', err);
        res.status(500).json({ message: 'Failed to send message.' });
    }
});

// GET endpoint for user's messages (conversation with admin)
app.get('/api/messages/user/:userEmail', authenticate, async (req, res) => {
    const { userEmail } = req.params;
    const tokenEmail = req.user?.email;
    
    // Users can only see their own messages
    if (tokenEmail !== userEmail && req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden' });
    }
    
    try {
        const messages = await Message.find({
            $or: [
                { from: userEmail, to: 'admin@gmail.com' },
                { from: 'admin', to: userEmail }
            ]
        }).sort({ createdAt: 1 });
        res.status(200).json(messages);
    } catch (err) {
        console.error('Error fetching user messages:', err);
        res.status(500).json({ message: 'Failed to fetch messages.' });
    }
});

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});
