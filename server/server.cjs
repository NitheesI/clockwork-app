const express = require('express');
const cors = require('cors');
const { initDB } = require('./database/database.cjs');
const userRoutes = require('./routes/userRoutes.cjs');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Mount API routes
app.use('/api/users', userRoutes);

// Root health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Clockwork REST API is operational' });
});

// 404 Handler for unknown API routes
app.use((req, res) => {
    res.status(404).json({ success: false, error: 'Endpoint not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Unhandled server error:', err);
    res.status(500).json({ success: false, error: 'Internal server error' });
});

// Initialize SQLite DB and start server
initDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Clockwork server running on http://localhost:${PORT}`);
        console.log('Available Endpoints:');
        console.log('  GET    /api/users (supports ?life_stage=Student&exercise=Daily)');
        console.log('  GET    /api/users/:id');
        console.log('  POST   /api/users');
        console.log('  PUT    /api/users/:id');
        console.log('  DELETE /api/users/:id');
    });
}).catch(err => {
    console.error('Failed to initialize database:', err);
});
