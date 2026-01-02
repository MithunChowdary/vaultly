import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI;

console.log('Attempting to connect to MongoDB...');

mongoose.connect(MONGO_URI, {
    serverSelectionTimeoutMS: 5000, // 5 seconds timeout
})
    .then(() => {
        console.log('✅ Connected to MongoDB Cluster');
        initCounter();
    })
    .catch(err => {
        console.error('❌ MongoDB connection error:', err.message);
    });

const VisitorSchema = new mongoose.Schema({
    count: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now }
});

const Visitor = mongoose.model('Visitor', VisitorSchema);

const initCounter = async () => {
    try {
        const existing = await Visitor.findOne();
        if (!existing) {
            await Visitor.create({ count: 1 });
            console.log('Counter initialized.');
        }
    } catch (err) {
        console.error('Error initializing counter:', err.message);
    }
};

app.get('/api/visitors', async (req, res) => {
    try {
        const visitor = await Visitor.findOneAndUpdate(
            {},
            { $inc: { count: 1 }, $set: { lastUpdated: Date.now() } },
            { new: true, upsert: true }
        );
        res.json({ count: visitor.count });
    } catch (error) {
        console.error('API Error:', error.message);
        res.status(500).json({ error: 'Failed to fetch visitor count' });
    }
});

app.get('/', (req, res) => res.send('Vaultly Backend Status: OK'));

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
