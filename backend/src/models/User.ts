import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: 'marketing' | 'admin' | 'sales' | 'research';
    avatar?: string;
    isActive: boolean;
}

const UserSchema = new Schema<IUser>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true, lowercase: true },
        passwordHash: { type: String, required: true },
        role: {
            type: String,
            enum: ['marketing', 'admin', 'sales', 'research'],
            required: true,
        },
        avatar: { type: String },
        isActive: { type: Boolean, default: true },
    },
    {
        timestamps: false,
        toJSON: {
            virtuals: true,
            transform: (_doc, ret: Record<string, unknown>) => {
                ret.id = (ret._id as { toString(): string }).toString();
                delete ret._id;
                delete ret.__v;
                delete ret.passwordHash;
                return ret;
            },
        },
    }
);

export default mongoose.model<IUser>('User', UserSchema);
