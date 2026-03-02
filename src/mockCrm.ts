// Mock CRM service — replace with real API calls in production
import { BorrowerData } from './types';

// Test borrower records
const MOCK_BORROWERS: Record<string, BorrowerData> = {
    '1': {
        id: '1',
        name: 'Rajat Singhal',
        phone: '+919509161906',
        amountDue: 5000,
        dueDate: '2026-02-15',
        language: 'Hindi/English',
        daysPastDue: 11,
    },
    '2': {
        id: '2',
        name: 'Amit Sharma',
        phone: '+919999988888',
        amountDue: 12000,
        dueDate: '2026-02-10',
        language: 'English',
        daysPastDue: 16,
    },
};

export class MockCrmService {
    // Fetch borrower by ID
    async getBorrowerData(id: string): Promise<BorrowerData | null> {
        return MOCK_BORROWERS[id] ?? null;
    }

    // Log a Promise-to-Pay commitment
    async updatePtpStatus(id: string, date: string, amount: string): Promise<void> {
        console.log(`[CRM] PTP recorded → Borrower: ${id}, Date: ${date}, Amount: ₹${amount}`);
    }

    // Log the final call outcome
    async logOutcome(id: string, outcome: string, escalation: boolean): Promise<void> {
        console.log(`[CRM] Outcome → Borrower: ${id}, Result: ${outcome}, Escalate: ${escalation}`);
    }
}
