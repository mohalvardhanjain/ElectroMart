import pool from './config/db.js'
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import userRoutes from './routes/user.routes.js'

import errorHandler from './middleware/error.middleware.js'

const app = express();

app.use(helmet())

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}))

app.use(express.json());

app.use(cookieParser());

app.use('/api/users', userRoutes);

app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1')

        res.status(200).json({
            success: true,
            message: 'ElectroMart API is running!',
            database: 'connected'
        })
    } catch (error) {
        console.error('Database health check failed:', error.message)

        res.status(503).json({
            success: false,
            message: 'Database connection unavailable',
            database: 'disconnected'
        })
    }
})

app.use(errorHandler)

export default app;