import { Router, Response } from 'express';
import Lead from '../models/Lead';
import { verifyToken, AuthRequest } from '../middleware/auth';

const router = Router();

// All lead routes require authentication
router.use(verifyToken);

// GET /api/leads - List all leads (role-filtered)
router.get('/', async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user!;
        let query: Record<string, unknown> = {};

        // Role-based filtering
        if (user.role === 'sales') {
            query = { 'assignedTo.sales': user.id };
        } else if (user.role === 'research') {
            query = { 'assignedTo.research': user.id };
        } else if (user.role === 'marketing') {
            query = { createdBy: user.id };
        }
        // Admin sees all

        const leads = await Lead.find(query).sort({ createdAt: -1 });
        return res.json(leads);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to fetch leads' });
    }
});

// POST /api/leads - Create a new lead
router.post('/', async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user!;
        const now = new Date().toISOString();

        const lead = new Lead({
            ...req.body,
            status: 'new',
            priority: 'medium',
            isSampleCompleted: false,
            createdBy: user.id,
            createdAt: now,
            updatedAt: now,
            activities: [
                {
                    id: `A${Date.now()}`,
                    leadId: '', // Will be updated after save
                    type: 'created',
                    description: `Lead created by ${user.name}`,
                    performedBy: user.id,
                    performedAt: now,
                },
            ],
        });

        const saved = await lead.save();
        // Update activity leadId with actual ID
        saved.activities[0].leadId = saved._id.toString();
        await saved.save();

        return res.status(201).json(saved.toJSON());
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to create lead' });
    }
});

// GET /api/leads/:id - Get single lead
router.get('/:id', async (req: AuthRequest, res: Response) => {
    try {
        const lead = await Lead.findById(req.params.id);
        if (!lead) return res.status(404).json({ message: 'Lead not found' });
        return res.json(lead.toJSON());
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to fetch lead' });
    }
});

// PUT /api/leads/:id - Update lead (status, assignment, notes, priority, follow-up, etc.)
router.put('/:id', async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user!;
        const lead = await Lead.findById(req.params.id);
        if (!lead) return res.status(404).json({ message: 'Lead not found' });

        const {
            status,
            priority,
            assignedTo,
            internalNotes,
            followUpDate,
            sampleReportUrl,
            isSampleCompleted,
            newActivity,
            _appendNote,
        } = req.body;

        if (status !== undefined) lead.status = status;
        if (priority !== undefined) lead.priority = priority;
        if (assignedTo !== undefined) lead.assignedTo = assignedTo;
        if (internalNotes !== undefined) lead.internalNotes = internalNotes;
        if (_appendNote) {
            lead.internalNotes = lead.internalNotes
                ? `${lead.internalNotes}\n\n${_appendNote}`
                : _appendNote;
        }
        if (followUpDate !== undefined) lead.followUpDate = followUpDate;
        if (sampleReportUrl !== undefined) lead.sampleReportUrl = sampleReportUrl;
        if (isSampleCompleted !== undefined) lead.isSampleCompleted = isSampleCompleted;

        lead.updatedAt = new Date().toISOString();

        // Append activity if provided
        if (newActivity) {
            lead.activities.push({
                id: `A${Date.now()}`,
                leadId: lead._id.toString(),
                performedBy: user.id,
                performedAt: new Date().toISOString(),
                ...newActivity,
            });
        }

        const saved = await lead.save();
        return res.json(saved.toJSON());
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to update lead' });
    }
});

// DELETE /api/leads/:id - Admin only
router.delete('/:id', async (req: AuthRequest, res: Response) => {
    try {
        if (req.user!.role !== 'admin') {
            return res.status(403).json({ message: 'Only admins can delete leads' });
        }
        await Lead.findByIdAndDelete(req.params.id);
        return res.json({ message: 'Lead deleted successfully' });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to delete lead' });
    }
});

export default router;
