export type Intent =
  | 'PromiseToPay'
  | 'WillPayLater'
  | 'FinancialDifficulty'
  | 'WrongNumber'
  | 'CallBackLater'
  | 'Refusal'
  | 'DisputeAmount'
  | 'NoResponse'
  | 'Greeting'
  | 'Verification'
  | 'Information';

export type Outcome =
  | 'PTP_CAPTURED'
  | 'CALLBACK_SCHEDULED'
  | 'NEEDS_AGENT'
  | 'INVALID_CONTACT'
  | 'REFUSED_PAYMENT'
  | 'DISPUTE_RAISED'
  | 'NO_RESPONSE'
  | 'IN_PROGRESS';

export interface CallStructuredOutput {
  intent: Intent | string;
  commitment_date?: string;
  commitment_amount?: string;
  callback_time?: string;
  requires_escalation: boolean;
  call_outcome: Outcome;
  confidence_score: number;
}

export interface BorrowerData {
  id: string;
  name: string;
  phone: string;
  amountDue: number;
  dueDate: string;
  language: string;
  daysPastDue: number;
}

export interface CallState {
  borrower: BorrowerData;
  turns: { role: 'bot' | 'user'; text: string }[];
  currentOutcome: Outcome;
  isCallActive: boolean;
}
