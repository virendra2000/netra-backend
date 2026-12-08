const express = require('express');
const cookieParser = require("cookie-parser");
const cors = require('cors');
require('dotenv').config();
const connection = require('./db')
connection();
const app = express();
app.get('/api/health', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    let timer;
    try {
        const conn = require('mongoose').connection;
        if (conn.readyState !== 1 || !conn.db) throw new Error('Unavailable');
        await Promise.race([
            conn.db.command({ ping: 1 }),
            new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Timeout')), 5000); })
        ]);
        res.status(200).json({ status: 'UP', database: 'CONNECTED' });
    } catch {
        res.status(503).json({ status: 'DOWN', database: 'UNAVAILABLE' });
    } finally {
        clearTimeout(timer);
    }
});

app.use(express.json());
app.use(cors({
    origin: 'https://netraai.vercel.app',
    credentials: true,
}));
app.use((req, res, next) => {
    res.header('Access-Control-Expose-Headers', 'jwtoken');
    res.setHeader('Access-Control-Allow-Origin', 'https://netraai.vercel.app')
    next();
  });
app.use(cookieParser());
app.use(require('./routes/auth.js'));
const port = process.env.PORT || 8000;
app.listen(port, () => {
    console.log(`Server is Running on ${port} port`);
})
