import mongoose, { Document, Schema } from 'mongoose';

export interface IActivity {
    id: string;
    leadId: string;
    type:
    | 'created'
    | 'assigned'
    | 'status_changed'
    | 'email_sent'
    | 'email_received'
    | 'note_added'
    | 'follow_up_set'
    | 'sample_uploaded'
    | 'sample_sent';
    description: string;
    performedBy: string;
    performedAt: string;
    metadata?: Record<string, unknown>;
}

export interface ILead extends Document {
    id: string;
    reportTitle: string;
    clientName: string;
    designation?: string;
    companyName: string;
    country: string;
    contactNumber?: string;
    email: string;
    clientMessage?: string;
    leadSource?: 'website' | 'referral' | 'social_media' | 'email_campaign' | 'direct' | 'other';
    status:
    | 'new'
    | 'assigned'
    | 'in_progress'
    | 'waiting_for_client'
    | 'sample_sent'
    | 'closed_won'
    | 'closed_lost';
    priority: 'high' | 'medium' | 'low';
    assignedTo?: {
        sales?: string;
        research?: string;
    };
    createdBy: string;
    createdAt: string;
    updatedAt: string;
    followUpDate?: string;
    internalNotes?: string;
    sampleReportUrl?: string;
    isSampleCompleted: boolean;
    activities: IActivity[];
}

const ActivitySchema = new Schema<IActivity>(
    {
        id: { type: String, required: true },
        leadId: { type: String, required: true },
        type: { type: String, required: true },
        description: { type: String, required: true },
        performedBy: { type: String, required: true },
        performedAt: { type: String, required: true },
        metadata: { type: Schema.Types.Mixed },
    },
    { _id: false }
);

const AssignedToSchema = new Schema(
    {
        sales: { type: String },
        research: { type: String },
    },
    { _id: false }
);

const LeadSchema = new Schema<ILead>(
    {
        reportTitle: { type: String, required: true },
        clientName: { type: String, required: true },
        designation: { type: String },
        companyName: { type: String, required: true },
        country: { type: String, required: true },
        contactNumber: { type: String },
        email: { type: String, required: true },
        clientMessage: { type: String },
        leadSource: {
            type: String,
            enum: ['website', 'referral', 'social_media', 'email_campaign', 'direct', 'other'],
        },
        status: {
            type: String,
            enum: [
                'new',
                'assigned',
                'in_progress',
                'waiting_for_client',
                'sample_sent',
                'closed_won',
                'closed_lost',
            ],
            default: 'new',
        },
        priority: {
            type: String,
            enum: ['high', 'medium', 'low'],
            default: 'medium',
        },
        assignedTo: { type: AssignedToSchema },
        createdBy: { type: String, required: true },
        createdAt: { type: String, required: true },
        updatedAt: { type: String, required: true },
        followUpDate: { type: String },
        internalNotes: { type: String },
        sampleReportUrl: { type: String },
        isSampleCompleted: { type: Boolean, default: false },
        activities: { type: [ActivitySchema], default: [] },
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

export default mongoose.model<ILead>('Lead', LeadSchema);
