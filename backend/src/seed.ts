/**
 * Seed script - Run once to populate MongoDB with mock data
 * Usage: npm run seed
 */
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

import User from './models/User';
import Lead from './models/Lead';
import Task from './models/Task';
import Notification from './models/Notification';

const MONGODB_URI = process.env.MONGODB_URI || '';

async function seed() {
    console.log('🌱 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to marketing_crm database');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
        User.deleteMany({}),
        Lead.deleteMany({}),
        Task.deleteMany({}),
        Notification.deleteMany({}),
    ]);

    // Seed Users
    console.log('👥 Seeding users...');
    const passwordHash = await bcrypt.hash('password', 10);

    const users = await User.insertMany([
        {
            name: 'Sarah Johnson',
            email: 'sarah@marketresearch.com',
            passwordHash,
            role: 'marketing',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
            isActive: true,
        },
        {
            name: 'Michael Chen',
            email: 'michael@marketresearch.com',
            passwordHash,
            role: 'admin',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=michael',
            isActive: true,
        },
        {
            name: 'Emily Rodriguez',
            email: 'emily@marketresearch.com',
            passwordHash,
            role: 'sales',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=emily',
            isActive: true,
        },
        {
            name: 'David Kim',
            email: 'david@marketresearch.com',
            passwordHash,
            role: 'sales',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=david',
            isActive: true,
        },
        {
            name: 'Lisa Thompson',
            email: 'lisa@marketresearch.com',
            passwordHash,
            role: 'research',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisa',
            isActive: true,
        },
        {
            name: 'James Wilson',
            email: 'james@marketresearch.com',
            passwordHash,
            role: 'research',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=james',
            isActive: true,
        },
    ]);

    // Map users by email for easy lookup
    const userMap: Record<string, string> = {};
    users.forEach(u => { userMap[u.email] = u._id.toString(); });

    const sarah = userMap['sarah@marketresearch.com'];
    const michael = userMap['michael@marketresearch.com'];
    const emily = userMap['emily@marketresearch.com'];
    const david = userMap['david@marketresearch.com'];
    const lisa = userMap['lisa@marketresearch.com'];
    const james = userMap['james@marketresearch.com'];

    // Seed Leads
    console.log('📋 Seeding leads...');
    const leads = await Lead.insertMany([
        {
            reportTitle: 'Global AI Market Analysis 2024',
            clientName: 'John Anderson',
            designation: 'VP of Strategy',
            companyName: 'TechVentures Inc.',
            country: 'United States',
            contactNumber: '+1-555-0123',
            email: 'john.anderson@techventures.com',
            clientMessage: 'Looking for comprehensive market analysis on AI adoption in enterprise software.',
            leadSource: 'website',
            status: 'closed_won',
            priority: 'high',
            assignedTo: { sales: emily, research: lisa },
            createdBy: sarah,
            createdAt: '2024-01-15T10:30:00Z',
            updatedAt: '2024-01-20T14:20:00Z',
            followUpDate: '2024-01-25T09:00:00Z',
            internalNotes: 'High-value client, urgent timeline',
            isSampleCompleted: true,
            activities: [],
        },
        {
            reportTitle: 'Healthcare Digital Transformation Study',
            clientName: 'Maria Garcia',
            designation: 'Chief Innovation Officer',
            companyName: 'MediCare Solutions',
            country: 'Spain',
            contactNumber: '+34-612-345-678',
            email: 'maria.garcia@medicare.es',
            clientMessage: 'Interested in understanding digital transformation trends in European healthcare.',
            leadSource: 'referral',
            status: 'in_progress',
            priority: 'high',
            assignedTo: { sales: emily, research: james },
            createdBy: sarah,
            createdAt: '2024-01-18T09:15:00Z',
            updatedAt: '2024-01-19T16:45:00Z',
            followUpDate: '2024-01-22T10:00:00Z',
            internalNotes: 'Follow up on sample report delivery',
            isSampleCompleted: false,
            activities: [],
        },
        {
            reportTitle: 'Fintech Startup Ecosystem Report',
            clientName: 'Robert Taylor',
            designation: 'Investment Director',
            companyName: 'Global Capital Partners',
            country: 'United Kingdom',
            contactNumber: '+44-20-7946-0958',
            email: 'robert.taylor@globalcapital.com',
            clientMessage: 'Need detailed analysis of fintech startups in Southeast Asia for investment decisions.',
            leadSource: 'email_campaign',
            status: 'sample_sent',
            priority: 'medium',
            assignedTo: { sales: david, research: lisa },
            createdBy: sarah,
            createdAt: '2024-01-10T14:20:00Z',
            updatedAt: '2024-01-19T11:30:00Z',
            followUpDate: '2024-01-23T15:00:00Z',
            internalNotes: 'Sample report sent, waiting for feedback',
            sampleReportUrl: '/reports/sample-fintech-sea.pdf',
            isSampleCompleted: true,
            activities: [],
        },
        {
            reportTitle: 'Sustainable Packaging Market Research',
            clientName: 'Anna Schmidt',
            designation: 'Sustainability Manager',
            companyName: 'EcoPack Industries',
            country: 'Germany',
            contactNumber: '+49-30-2758-4920',
            email: 'anna.schmidt@ecopack.de',
            clientMessage: 'Looking for market research on sustainable packaging solutions in European markets.',
            leadSource: 'social_media',
            status: 'assigned',
            priority: 'medium',
            assignedTo: { sales: emily, research: james },
            createdBy: sarah,
            createdAt: '2024-01-19T08:45:00Z',
            updatedAt: '2024-01-19T10:30:00Z',
            followUpDate: '2024-01-24T11:00:00Z',
            internalNotes: '',
            isSampleCompleted: false,
            activities: [],
        },
        {
            reportTitle: 'E-commerce Trends in Middle East',
            clientName: 'Ahmed Hassan',
            designation: 'CEO',
            companyName: 'Desert Commerce',
            country: 'UAE',
            contactNumber: '+971-4-123-4567',
            email: 'ahmed@desertcommerce.ae',
            clientMessage: 'Need comprehensive report on e-commerce growth in GCC countries.',
            leadSource: 'direct',
            status: 'new',
            priority: 'low',
            createdBy: sarah,
            createdAt: '2024-01-20T11:20:00Z',
            updatedAt: '2024-01-20T11:20:00Z',
            isSampleCompleted: false,
            activities: [],
        },
        {
            reportTitle: 'Cybersecurity Market Forecast 2024-2029',
            clientName: 'Jennifer Lee',
            designation: 'CTO',
            companyName: 'SecureNet Solutions',
            country: 'Singapore',
            contactNumber: '+65-6123-4567',
            email: 'jennifer.lee@securenet.sg',
            clientMessage: 'Looking for cybersecurity market forecast with focus on APAC region.',
            leadSource: 'website',
            status: 'waiting_for_client',
            priority: 'high',
            assignedTo: { sales: david, research: lisa },
            createdBy: sarah,
            createdAt: '2024-01-12T16:00:00Z',
            updatedAt: '2024-01-18T13:45:00Z',
            followUpDate: '2024-01-21T09:30:00Z',
            internalNotes: 'Client reviewing proposal, follow up on Monday',
            isSampleCompleted: true,
            activities: [],
        },
        {
            reportTitle: 'EV Battery Technology Analysis',
            clientName: 'Carlos Mendez',
            designation: 'R&D Director',
            companyName: 'AutoTech Innovations',
            country: 'Mexico',
            contactNumber: '+52-55-1234-5678',
            email: 'carlos.mendez@autotech.mx',
            clientMessage: 'Need analysis on EV battery technology trends and market leaders.',
            leadSource: 'referral',
            status: 'closed_lost',
            priority: 'medium',
            assignedTo: { sales: emily, research: james },
            createdBy: sarah,
            createdAt: '2024-01-08T10:00:00Z',
            updatedAt: '2024-01-17T15:30:00Z',
            internalNotes: 'Client chose competitor, budget constraints',
            isSampleCompleted: true,
            activities: [],
        },
        {
            reportTitle: 'Retail Analytics Platform Comparison',
            clientName: 'Sophie Martin',
            designation: 'Data Director',
            companyName: 'RetailMax Group',
            country: 'France',
            contactNumber: '+33-1-23-45-67-89',
            email: 'sophie.martin@retailmax.fr',
            clientMessage: 'Looking for comparison of retail analytics platforms for our stores.',
            leadSource: 'email_campaign',
            status: 'in_progress',
            priority: 'low',
            assignedTo: { sales: david, research: lisa },
            createdBy: sarah,
            createdAt: '2024-01-16T09:30:00Z',
            updatedAt: '2024-01-19T14:00:00Z',
            followUpDate: '2024-01-26T10:00:00Z',
            internalNotes: '',
            isSampleCompleted: false,
            activities: [],
        },
    ]);

    // Add activities for leads now that they have IDs
    for (const lead of leads) {
        (lead.activities as unknown[]).push({
            id: `A${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            leadId: lead._id.toString(),
            type: 'created',
            description: `Lead created by Sarah Johnson`,
            performedBy: sarah,
            performedAt: lead.createdAt,
        });
        await lead.save();
    }

    // Seed Tasks
    console.log('✅ Seeding tasks...');
    await Task.insertMany([
        {
            leadId: leads[1]._id.toString(),
            title: 'Complete Healthcare Digital Transformation Sample',
            description: 'Prepare sample report for European healthcare sector',
            assignedTo: james,
            dueDate: '2024-01-22T17:00:00Z',
            priority: 'high',
            status: 'in_progress',
        },
        {
            leadId: leads[3]._id.toString(),
            title: 'Research Sustainable Packaging Solutions',
            description: 'Gather data on European sustainable packaging market',
            assignedTo: james,
            dueDate: '2024-01-25T17:00:00Z',
            priority: 'medium',
            status: 'pending',
        },
        {
            leadId: leads[5]._id.toString(),
            title: 'Finalize Cybersecurity Market Forecast',
            description: 'Complete APAC cybersecurity analysis',
            assignedTo: lisa,
            dueDate: '2024-01-21T17:00:00Z',
            priority: 'high',
            status: 'in_progress',
        },
        {
            leadId: leads[7]._id.toString(),
            title: 'Compare Retail Analytics Platforms',
            description: 'Research and compare top retail analytics platforms',
            assignedTo: lisa,
            dueDate: '2024-01-26T17:00:00Z',
            priority: 'low',
            status: 'pending',
        },
    ]);

    // Seed Notifications
    console.log('🔔 Seeding notifications...');
    await Notification.insertMany([
        {
            userId: emily,
            title: 'New Lead Assigned',
            message: 'You have been assigned to Sustainable Packaging Market Research',
            type: 'info',
            isRead: false,
            createdAt: '2024-01-19T10:30:00Z',
            actionUrl: `/leads/${leads[3]._id.toString()}`,
        },
        {
            userId: emily,
            title: 'Client Replied',
            message: 'John Anderson replied to your email about AI Market Analysis',
            type: 'success',
            isRead: false,
            createdAt: '2024-01-18T16:35:00Z',
            actionUrl: `/leads/${leads[0]._id.toString()}`,
        },
        {
            userId: lisa,
            title: 'Sample Report Uploaded',
            message: 'Your sample report for Fintech Startup Ecosystem has been sent to client',
            type: 'success',
            isRead: true,
            createdAt: '2024-01-19T11:35:00Z',
            actionUrl: `/leads/${leads[2]._id.toString()}`,
        },
        {
            userId: david,
            title: 'Follow-up Reminder',
            message: 'Follow-up with Jennifer Lee about Cybersecurity Market Forecast is due today',
            type: 'warning',
            isRead: false,
            createdAt: '2024-01-21T09:00:00Z',
            actionUrl: `/leads/${leads[5]._id.toString()}`,
        },
        {
            userId: michael,
            title: 'New Unassigned Lead',
            message: 'E-commerce Trends in Middle East needs to be assigned',
            type: 'warning',
            isRead: false,
            createdAt: '2024-01-20T11:25:00Z',
            actionUrl: `/leads/${leads[4]._id.toString()}`,
        },
    ]);

    console.log('\n🎉 Seed complete!');
    console.log(`   Users created: ${users.length}`);
    console.log(`   Leads created: ${leads.length}`);
    console.log(`   Tasks created: 4`);
    console.log(`   Notifications created: 5`);
    console.log('\n📝 Demo Login Credentials (password: "password"):');
    console.log('   Admin   : michael@marketresearch.com');
    console.log('   Marketing: sarah@marketresearch.com');
    console.log('   Sales   : emily@marketresearch.com');
    console.log('   Research : lisa@marketresearch.com');

    await mongoose.disconnect();
    process.exit(0);
}

seed().catch(err => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
});
