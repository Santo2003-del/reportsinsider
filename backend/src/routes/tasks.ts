import { Router, Response } from 'express';
import Task from '../models/Task';
import { verifyToken, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(verifyToken);

// GET /api/tasks
router.get('/', async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user!;
        let query: Record<string, unknown> = {};

        if (user.role !== 'admin') {
            query.assignedTo = user.id;
        }

        const tasks = await Task.find(query).sort({ dueDate: 1 });
        return res.json(tasks.map(t => t.toJSON()));
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to fetch tasks' });
    }
});

// POST /api/tasks
router.post('/', async (req: AuthRequest, res: Response) => {
    try {
        const task = new Task({ ...req.body });
        const saved = await task.save();
        return res.status(201).json(saved.toJSON());
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to create task' });
    }
});

// PUT /api/tasks/:id - Update task status
router.put('/:id', async (req: AuthRequest, res: Response) => {
    try {
        const task = await Task.findByIdAndUpdate(
            req.params.id,
            { ...req.body },
            { new: true }
        );
        if (!task) return res.status(404).json({ message: 'Task not found' });
        return res.json(task.toJSON());
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to update task' });
    }
});

export default router;
