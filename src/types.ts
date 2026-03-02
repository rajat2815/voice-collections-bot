// All shared types and interfaces used across the bot

// What the borrower is trying to say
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

// Final result of a call session
export type Outcome =
  | 'PTP_CAPTURED'
  | 'CALLBACK_SCHEDULED'
  | 'NEEDS_AGENT'
  | 'INVALID_CONTACT'
  | 'REFUSED_PAYMENT'
  | 'DISPUTE_RAISED'
  | 'NO_RESPONSE'
  | 'IN_PROGRESS';

// Structured JSON the bot produces at the end of every call
export interface CallStructuredOutput {
  intent: Intent | string;
  commitment_date?: string;
  commitment_amount?: string;
  callback_time?: string;
  requires_escalation: boolean;
  call_outcome: Outcome;
  confidence_score: number;
}

// Borrower info fetched from CRM before the call
export interface BorrowerData {
  id: string;
  name: string;
  phone: string;
  amountDue: number;
  dueDate: string;
  language: string;
  daysPastDue: number;
}

// Live state of a call — conversation history + current outcome
export interface CallState {
  borrower: BorrowerData;
  turns: { role: 'bot' | 'user'; text: string }[];
  currentOutcome: Outcome;
  isCallActive: boolean;
}
