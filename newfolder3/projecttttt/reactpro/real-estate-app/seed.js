const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/', {
  dbName: 'real-estate-app'
}).then(() => {
  console.log('Connected to MongoDB for seeding');
}).catch(err => {
  console.error('MongoDB connection error:', err);
});

// Define schemas (same as in server.js)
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

const User = mongoose.model('User', userSchema);
const Property = mongoose.model('Property', propertySchema);

// Sample data
const sampleUsers = [
  { email: 'user1@example.com', password: 'password1' },
  { email: 'user2@example.com', password: 'password2' },
  { email: 'user3@example.com', password: 'password3' }
];

const sampleProperties = [
  { title:"Cozy 2BHK — Koramangala", location:"Koramangala, Bangalore", price:25000, type:"Apartment", bhk:2, image:"https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=60", lat:12.9352, lng:77.6245, datePosted: '2025-08-10', furnished: "Furnished", amenities: ["Parking", "Garden"] },
  { title:"Modern 1BHK — Andheri West", location:"Andheri West, Mumbai", price:30000, type:"Flat", bhk:1, image:"https://images.unsplash.com/photo-1572120360610-d971b9d7767c?auto=format&fit=crop&w=900&q=60", lat:19.1197, lng:72.8468, datePosted: '2025-07-22', furnished: "Semi-Furnished", amenities: ["24/7 Security"] },
  { title:"Luxury Villa — Whitefield", location:"Whitefield, Bangalore", price:120000, type:"Villa", bhk:4, image:"https://images.unsplash.com/photo-1572120360610-d971b9d7767c?auto=format&fit=crop&w=900&q=60", lat:12.9699, lng:77.7499, datePosted: '2025-09-01', furnished: "Furnished", amenities: ["Swimming Pool", "Gym", "Garden"] },
  { title:"1 RK Studio — Banjara Hills", location:"Banjara Hills, Hyderabad", price:15000, type:"Studio", bhk:1, image:"https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=60", lat:17.4219, lng:78.4564, datePosted: '2025-06-15', furnished: "Unfurnished", amenities: ["Parking"] },
  { title:"3BHK — Powai", location:"Powai, Mumbai", price:45000, type:"Apartment", bhk:3, image:"https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=60", lat:19.1196, lng:72.9046, datePosted: '2025-08-05', furnished: "Furnished", amenities: ["Gym", "24/7 Security"] },
  { title:"2BHK — Viman Nagar", location:"Viman Nagar, Pune", price:22000, type:"Apartment", bhk:2, image:"https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=900&q=60", lat:18.5670, lng:73.9143, datePosted: '2025-08-20', furnished: "Semi-Furnished", amenities: ["Parking"] },
  { title:"PG Room — Civil Lines", location:"Civil Lines, Delhi", price:9000, type:"PG", bhk:0, image:"https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=900&q=60", lat:28.6574, lng:77.2303, datePosted: '2025-05-30', furnished: "Furnished", amenities: [] },
  { title:"2BHK — Salt Lake", location:"Salt Lake, Kolkata", price:18000, type:"Flat", bhk:2, image:"https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=60", lat:22.5726, lng:88.3639, datePosted: '2025-07-11', furnished: "Unfurnished", amenities: ["Parking"] },
  { title:"Studio — MG Road", location:"MG Road, Bangalore", price:14000, type:"Studio", bhk:1, image:"https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=60", lat:12.9716, lng:77.5946, datePosted: '2025-08-28', furnished: "Furnished", amenities: ["24/7 Security"] },
  { title:"3BHK Villa — Gurgaon", location:"Golf Course Road, Gurgaon", price:80000, type:"Villa", bhk:3, image:"https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=900&q=60", lat:28.4595, lng:77.0266, datePosted: '2025-07-19', furnished: "Furnished", amenities: ["Swimming Pool", "Parking", "Garden"] },
  { title:"1BHK — Kothrud", location:"Kothrud, Pune", price:12000, type:"Flat", bhk:1, image:"https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=900&q=60", lat:18.4820, lng:73.8176, datePosted: '2025-06-25', furnished: "Semi-Furnished", amenities: ["Parking"] },
  { title:"2BHK Commercial Space", location:"Noida Sector 62, Noida", price:20000, type:"Commercial", bhk:2, image:"https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=60", lat:28.6127, lng:77.3779, datePosted: '2025-08-14', furnished: "Unfurnished", amenities: ["Parking", "24/7 Security"] },
  { title:"Residential Plot", location:"Alwarpet, Chennai", price:240000, type:"Plot", bhk:0, image:"https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=900&q=60", lat:13.0419, lng:80.2594, datePosted: '2025-07-01', furnished: "Unfurnished", amenities: [] },
  { title:"3BHK — Indiranagar", location:"Indiranagar, Bangalore", price:60000, type:"Apartment", bhk:3, image:"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=60", lat:12.9719, lng:77.6412, datePosted: '2025-09-02', furnished: "Furnished", amenities: ["Gym", "Parking"] },
  { title:"1 RK — Kormangala", location:"Koramangala 1st Block, Bangalore", price:10000, type:"Studio", bhk:1, image:"https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=900&q=60", lat:12.9372, lng:77.6245, datePosted: '2025-05-18', furnished: "Semi-Furnished", amenities: ["Parking"] },
  { title:"2BHK — Banjara Hills", location:"Banjara Hills, Hyderabad", price:27000, type:"Apartment", bhk:2, image:"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=60", lat:17.4160, lng:78.4564, datePosted: '2025-08-18', furnished: "Furnished", amenities: ["24/7 Security"] },
  { title:"2BHK — Ahmedabad", location:"Navrangpura, Ahmedabad", price:18000, type:"Apartment", bhk:2, image:"https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=900&q=60", lat:23.0225, lng:72.5714, datePosted: '2025-07-29', furnished: "Unfurnished", amenities: ["Parking"] },
  { title:"3BHK — Vadodara", location:"Alkapuri, Vadodara", price:30000, type:"House", bhk:3, image:"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=60", lat:22.3072, lng:73.1812, datePosted: '2025-06-05', furnished: "Furnished", amenities: ["Garden"] },
  { title:"PG — Jadavpur", location:"Jadavpur, Kolkata", price:7000, type:"PG", bhk:0, image:"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=60", lat:22.4958, lng:88.3558, datePosted: '2025-08-25', furnished: "Furnished", amenities: [] },
  { title:"2BHK — Lucknow", location:"Gomti Nagar, Lucknow", price:16000, type:"Apartment", bhk:2, image:"https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=60", lat:26.8467, lng:80.9462, datePosted: '2025-09-03', furnished: "Semi-Furnished", amenities: ["Parking"] }
];

async function seedDatabase() {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Property.deleteMany({});

    // Insert sample users
    await User.insertMany(sampleUsers);
    console.log('Sample users inserted');

    // Insert sample properties
    await Property.insertMany(sampleProperties);
    console.log('Sample properties inserted');

    console.log('Database seeded successfully');
  } catch (err) {
    console.error('Error seeding database:', err);
  } finally {
    mongoose.connection.close();
  }
}

seedDatabase();
