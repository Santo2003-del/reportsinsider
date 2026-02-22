import mongoose, { Document, Schema } from 'mongoose';

export interface INotification extends Document {
    id: string;
    userId: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    isRead: boolean;
    createdAt: string;
    actionUrl?: string;
}

const NotificationSchema = new Schema<INotification>(
    {
        userId: { type: String, required: true },
        title: { type: String, required: true },
        message: { type: String, required: true },
        type: {
            type: String,
            enum: ['info', 'success', 'warning', 'error'],
            default: 'info',
        },
        isRead: { type: Boolean, default: false },
        createdAt: { type: String, required: true },
        actionUrl: { type: String },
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

export default mongoose.model<INotification>('Notification', NotificationSchema);
