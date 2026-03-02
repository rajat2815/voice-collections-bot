import { BorrowerData } from './types';

const MOCK_BORROWERS: Record<string, BorrowerData> = {
    '1': {
        id: '1',
        name: 'Rajat Singhal',
        phone: '+919509161906',
        amountDue: 5000,
        dueDate: '2026-02-15',
        language: 'Hindi/English',
        daysPastDue: 11
    },
    '2': {
        id: '2',
        name: 'Amit Sharma',
        phone: '+919999988888',
        amountDue: 12000,
        dueDate: '2026-02-10',
        language: 'English',
        daysPastDue: 16
    }
};

export class MockCrmService {
    async getBorrowerData(id: string): Promise<BorrowerData | null> {
        return MOCK_BORROWERS[id] || null;
    }

    async updatePtpStatus(id: string, date: string, amount: string): Promise<void> {
        console.log(`[CRM] Updated PTP for borrower ${id}: Date=${date}, Amount=${amount}`);
    }

    async logOutcome(id: string, outcome: string, escalation: boolean): Promise<void> {
        console.log(`[CRM] Logged outcome for borrower ${id}: Outcome=${outcome}, Escalation=${escalation}`);
    }
}
