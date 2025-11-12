const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config(); // Load environment variables from .env
const app = express();
const PORT = process.env.PORT || 3000;

const cors = require('cors'); // <-- NEW

const MONGO_URI = 'mongodb+srv://theyashvs:M9qHBFksT69BXw1p@cluster0.6c03bre.mongodb.net/?appName=Cluster0';

// --- Middlewares ---
app.use(express.json()); // To parse JSON bodies from the fetch request
app.use(cors()); // <-- NEW: Allow cross-origin requests

// --- 1. Connect to MongoDB ---
mongoose.connect(MONGO_URI)
  .then(() => console.log('🟢 MongoDB Connected Successfully!'))
  .catch(err => {
    console.error('🔴 MongoDB connection error:', err);
    process.exit(1); // Exit if connection fails
  });

// --- 2. Define Schema and Model (UPDATED) ---
const quoteSchema = new mongoose.Schema({
    // Existing fields
    name: { type: String, required: true, trim: true },
    company: { type: String, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    message: { type: String, required: true },
    
    // NEW Fare Calculator Fields
    origin: { type: String, trim: true },
    destination: { type: String, trim: true },
    shipmentWeight: { type: Number, min: 0 },
    calculatedFare: { type: Number, min: 0 },

    submittedAt: { type: Date, default: Date.now }
});

const QuoteRequest = mongoose.model('QuoteRequest', quoteSchema);


// --- 3. POST Route: Submit Data (UPDATED to include new fields) ---
app.post('/submit-data', async (req, res) => {
    try {
        // Destructure all fields, including new ones
        const { name, company, email, phone, message, origin, destination, shipmentWeight, calculatedFare } = req.body;

        // Basic validation for required fields
        if (!name || !email || !message) {
            return res.status(400).json({ message: 'Missing required fields: Name, Email, and Message.' });
        }

        // Create a new document with all data
        const newQuote = new QuoteRequest({
            name,
            company,
            email,
            phone,
            message,
            origin: origin || 'N/A', 
            destination: destination || 'N/A',
            shipmentWeight: shipmentWeight ? parseFloat(shipmentWeight) : 0,
            calculatedFare: calculatedFare ? parseFloat(calculatedFare) : 0
        });

        await newQuote.save();

        res.status(201).json({ 
            message: 'Quote request submitted successfully!', 
            data: newQuote 
        });

    } catch (error) {
        console.error('Error submitting data:', error);
        let errorMessage = 'An unexpected error occurred.';
        if (error.code === 11000) {
            errorMessage = 'An account with this email already exists.'; 
        } else if (error.name === 'ValidationError') {
            errorMessage = 'Data validation failed. Please check your inputs.';
        }
        
        res.status(500).json({ message: errorMessage, error: error.message });
    }
});


// --- 4. GET Route: Get All Submissions (EXISTING) ---
app.get('/get-all-quotes', async (req, res) => {
    try {
        const allQuotes = await QuoteRequest.find().sort({ submittedAt: -1 });
        
        // Add headers to prevent caching on the admin panel
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate'); 
        res.setHeader('Pragma', 'no-cache'); 
        res.setHeader('Expires', '0'); 

        res.status(200).json(allQuotes);
    } catch (error) {
        console.error('Error fetching quotes:', error);
        res.status(500).json({ message: 'Failed to fetch quotes', error: error.message });
    }
});


// --- 5. NEW ROUTE: DELETE Quote Request ---
app.delete('/delete-quote/:id', async (req, res) => {
    try {
        const quoteId = req.params.id;
        const result = await QuoteRequest.findByIdAndDelete(quoteId);

        if (!result) {
            return res.status(404).json({ message: 'Quote request not found' });
        }

        res.status(200).json({ message: 'Quote request deleted successfully' });
    } catch (error) {
        console.error('Error deleting quote:', error);
        res.status(500).json({ message: 'Failed to delete quote', error: error.message });
    }
});

// --- 6. NEW ROUTE: PUT/Update Quote Request (for editing from admin) ---
app.put('/update-quote/:id', async (req, res) => {
    try {
        const quoteId = req.params.id;
        const updateData = req.body;

        const updatedQuote = await QuoteRequest.findByIdAndUpdate(
            quoteId, 
            updateData, 
            { new: true, runValidators: true } // {new: true} returns the updated document
        );

        if (!updatedQuote) {
            return res.status(404).json({ message: 'Quote request not found' });
        }

        res.status(200).json({ 
            message: 'Quote request updated successfully', 
            data: updatedQuote 
        });
    } catch (error) {
        console.error('Error updating quote:', error);
        let errorMessage = 'An unexpected error occurred during update.';
       if (error.code === 11000) {
           errorMessage = 'OK!'; 
        } 
        else if (error.name === 'ValidationError') {
            errorMessage = 'Update validation failed. Please check your inputs.';
        }
        res.status(500).json({ message: errorMessage, error: error.message });
    }
});


// --- Start the Server ---
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});