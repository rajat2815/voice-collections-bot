// Scripted call simulation — no API key needed, shows the happy path end-to-end
// Run with: npm run simulate

import { MockCrmService } from './mockCrm';
import { VoiceBotStateMachine } from './stateMachine';
import { CallStructuredOutput } from './types';

async function runDemo(): Promise<void> {
    const crm = new MockCrmService();
    const borrower = await crm.getBorrowerData('1');

    if (!borrower) {
        console.error('Borrower not found.');
        return;
    }

    console.log(`\n--- Simulated Call: ${borrower.name} ---\n`);

    const bot = new VoiceBotStateMachine(borrower);

    // Turn 1: Bot greeting
    const greeting = `Hello, am I speaking with ${borrower.name}? This is Inya Collections calling regarding your overdue EMI of ₹${borrower.amountDue}.`;
    console.log(`Bot: ${greeting}`);
    bot.addTurn('bot', greeting);

    // Turn 2: Borrower confirms identity
    const user1 = 'Yes, this is Rajat. Why are you calling?';
    console.log(`You: ${user1}`);
    bot.addTurn('user', user1);

    // Turn 3: Bot explains dues
    const bot2 = `Thanks for confirming, Rajat. Your EMI of ₹${borrower.amountDue} was due on ${borrower.dueDate} and is now ${borrower.daysPastDue} days overdue. When do you plan to pay?`;
    console.log(`Bot: ${bot2}`);
    bot.addTurn('bot', bot2);

    // Turn 4: Borrower gives a PTP
    const user2 = "Sorry for the delay. I'll pay the full amount by this Friday, February 28th.";
    console.log(`You: ${user2}`);
    bot.addTurn('user', user2);

    // Turn 5: Bot confirms and closes
    const bot3 = `Got it, Rajat. I've noted ₹${borrower.amountDue} by February 28th. Please make sure the payment goes through. Have a great day!`;
    console.log(`Bot: ${bot3}`);
    bot.addTurn('bot', bot3);

    // Final structured output (in production, parsed from the model's last response)
    const finalOutput: CallStructuredOutput = {
        intent: 'PromiseToPay',
        commitment_date: '2026-02-28',
        commitment_amount: '5000',
        callback_time: '',
        requires_escalation: false,
        call_outcome: 'PTP_CAPTURED',
        confidence_score: 0.95,
    };

    const result = bot.finalizeCall(finalOutput);
    console.log('\n--- Structured Output ---');
    console.log(JSON.stringify(result, null, 2));

    // Write back to CRM
    await crm.updatePtpStatus(borrower.id, result.commitment_date!, result.commitment_amount!);
    await crm.logOutcome(borrower.id, result.call_outcome, result.requires_escalation);

    console.log('\n--- Done ---\n');
}

runDemo().catch(console.error);
