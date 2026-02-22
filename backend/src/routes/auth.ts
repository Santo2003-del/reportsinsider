import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Lead from '../models/Lead';
import Task from '../models/Task';
import Notification from '../models/Notification';

const router = Router();

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        // Find user by email
        const user = await User.findOne({ email: email.toLowerCase(), isActive: true });

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials. No user found with this email.' });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.passwordHash);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials. Wrong password.' });
        }

        // Generate JWT
        const secret = process.env.JWT_SECRET || 'fallback_secret';
        const token = jwt.sign(
            {
                id: user._id.toString(),
                email: user.email,
                role: user.role,
                name: user.name,
            },
            secret,
            { expiresIn: '7d' }
        );

        // Return token and user (passwordHash is excluded by toJSON transform)
        return res.json({
            token,
            user: user.toJSON(),
        });
    } catch (err) {
        console.error('Login error:', err);
        return res.status(500).json({ message: 'Server error during login' });
    }
});

// POST /api/auth/me  - verify token and get current user
router.get('/me', async (req: Request, res: Response) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'No token' });
        }
        const token = authHeader.split(' ')[1];
        const secret = process.env.JWT_SECRET || 'fallback_secret';
        const decoded = jwt.verify(token, secret) as { id: string };
        const user = await User.findById(decoded.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        return res.json(user.toJSON());
    } catch {
        return res.status(401).json({ message: 'Invalid token' });
    }
});

// GET /api/auth/seed - Populate DB (Temporary for setup)
router.get('/seed', async (_req: Request, res: Response) => {
    try {
        const passwordHash = await bcrypt.hash('password', 10);

        // Clear existing data (Optional, safety first)
        await User.deleteMany({});
        await Lead.deleteMany({});
        await Task.deleteMany({});
        await Notification.deleteMany({});

        const users = await User.insertMany([
            { name: 'Sarah Johnson', email: 'sarah@marketresearch.com', passwordHash, role: 'marketing', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah', isActive: true },
            { name: 'Michael Chen', email: 'michael@marketresearch.com', passwordHash, role: 'admin', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=michael', isActive: true }
        ]);

        return res.json({ message: 'Seed successful!', users: users.map(u => u.email) });
    } catch (err: any) {
        return res.status(500).json({ error: err.message });
    }
});

export default router;
