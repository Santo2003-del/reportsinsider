import { Router, Response } from 'express';
import Notification from '../models/Notification';
import { verifyToken, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(verifyToken);

// GET /api/notifications - Get notifications for current user
router.get('/', async (req: AuthRequest, res: Response) => {
    try {
        const notifications = await Notification.find({ userId: req.user!.id }).sort({
            createdAt: -1,
        });
        return res.json(notifications.map(n => n.toJSON()));
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to fetch notifications' });
    }
});

// PUT /api/notifications/:id/read - Mark single notification as read
router.put('/:id/read', async (req: AuthRequest, res: Response) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, userId: req.user!.id },
            { isRead: true },
            { new: true }
        );
        if (!notification) return res.status(404).json({ message: 'Notification not found' });
        return res.json(notification.toJSON());
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to update notification' });
    }
});

// PUT /api/notifications/read-all - Mark all notifications as read
router.put('/read-all', async (req: AuthRequest, res: Response) => {
    try {
        await Notification.updateMany({ userId: req.user!.id, isRead: false }, { isRead: true });
        return res.json({ message: 'All notifications marked as read' });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to mark notifications as read' });
    }
});

export default router;
