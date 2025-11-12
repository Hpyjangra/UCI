const mongoose = require('mongoose');

// FIX: Removed the duplicate 'mongodb+srv://' and the unnecessary '<' and '>' characters around the password.
// The password "M9qHBFksT69BXw1p" is assumed to be the correct, URL-safe password.
const MONGO_URI = 'mongodb+srv://theyashvs:M9qHBFksT69BXw1p@cluster0.6c03bre.mongodb.net/?appName=Cluster0'; 

dbConnect().catch(err => console.log("Database connection failed:", err));

async function dbConnect() {
    await mongoose.connect(MONGO_URI);
    console.log("Database connected successfully.");
}

module.exports = dbConnect;