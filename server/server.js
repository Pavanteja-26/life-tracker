require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
connectDB();

app.use(cors());
app.use(express.json());

app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/food', require('./routes/food'));
app.use('/api/sleep', require('./routes/sleep'));
app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'LifeTrack API is running' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
