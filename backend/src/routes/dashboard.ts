import { Router, Response } from 'express';
import Lead from '../models/Lead';
import { verifyToken, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(verifyToken);

// GET /api/dashboard/stats
router.get('/stats', async (_req: AuthRequest, res: Response) => {
    try {
        const leads = await Lead.find({});

        const totalLeads = leads.length;
        const pendingLeads = leads.filter(
            l => l.status !== 'closed_won' && l.status !== 'closed_lost'
        ).length;

        const closedWon = leads.filter(l => l.status === 'closed_won').length;
        const closedLost = leads.filter(l => l.status === 'closed_lost').length;
        const conversionRate =
            closedWon + closedLost > 0
                ? Math.round(((closedWon / (closedWon + closedLost)) * 100) * 10) / 10
                : 0;

        const today = new Date().toISOString().split('T')[0];
        const todaysFollowUps = leads.filter(
            l => l.followUpDate && l.followUpDate.startsWith(today)
        ).length;

        const highPriorityLeads = leads.filter(
            l =>
                l.priority === 'high' &&
                l.status !== 'closed_won' &&
                l.status !== 'closed_lost'
        ).length;

        const currentMonth = new Date().toISOString().slice(0, 7);
        const closedWonThisMonth = leads.filter(
            l => l.status === 'closed_won' && l.updatedAt.startsWith(currentMonth)
        ).length;
        const closedLostThisMonth = leads.filter(
            l => l.status === 'closed_lost' && l.updatedAt.startsWith(currentMonth)
        ).length;

        const samplePending = leads.filter(
            l =>
                l.assignedTo?.research &&
                !l.isSampleCompleted &&
                l.status !== 'closed_won' &&
                l.status !== 'closed_lost'
        ).length;

        return res.json({
            totalLeads,
            pendingLeads,
            conversionRate,
            todaysFollowUps,
            highPriorityLeads,
            closedWonThisMonth,
            closedLostThisMonth,
            samplePending,
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to compute dashboard stats' });
    }
});

export default router;
