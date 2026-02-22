import { Router, Response } from 'express';
import User from '../models/User';
import { verifyToken, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(verifyToken);

// GET /api/users - Get all active users (for assignment dropdowns etc.)
router.get('/', async (_req: AuthRequest, res: Response) => {
    try {
        const users = await User.find({ isActive: true }).select('-passwordHash');
        return res.json(users.map(u => u.toJSON()));
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to fetch users' });
    }
});

export default router;
