import mongoose, { Document, Schema } from 'mongoose';

export interface ITask extends Document {
    id: string;
    leadId: string;
    title: string;
    description?: string;
    assignedTo: string;
    dueDate: string;
    completedAt?: string;
    priority: 'high' | 'medium' | 'low';
    status: 'pending' | 'in_progress' | 'completed' | 'overdue';
}

const TaskSchema = new Schema<ITask>(
    {
        leadId: { type: String, required: true },
        title: { type: String, required: true },
        description: { type: String },
        assignedTo: { type: String, required: true },
        dueDate: { type: String, required: true },
        completedAt: { type: String },
        priority: {
            type: String,
            enum: ['high', 'medium', 'low'],
            default: 'medium',
        },
        status: {
            type: String,
            enum: ['pending', 'in_progress', 'completed', 'overdue'],
            default: 'pending',
        },
    },
    {
        toJSON: {
            virtuals: true,
            transform: (_doc, ret: Record<string, unknown>) => {
                ret.id = (ret._id as { toString(): string }).toString();
                delete ret._id;
                delete ret.__v;
                return ret;
            },
        },
    }
);

export default mongoose.model<ITask>('Task', TaskSchema);
