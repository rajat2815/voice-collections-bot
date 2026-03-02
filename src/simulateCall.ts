import { MockCrmService } from './mockCrm';
import { VoiceBotStateMachine } from './stateMachine';
import { CallStructuredOutput } from './types';

async function runDemo() {
    const crm = new MockCrmService();
    const borrower = await crm.getBorrowerData('1');

    if (!borrower) {
        console.error("Borrower not found");
        return;
    }

    console.log(`--- Starting Call with ${borrower.name} ---`);
    const bot = new VoiceBotStateMachine(borrower);

    // Turn 1: Bot Greeting
    const greeting = `Hello, am I speaking with ${borrower.name}? This is Inya Collections calling regarding your overdue EMI of ₹${borrower.amountDue}.`;
    console.log(`Bot: ${greeting}`);
    bot.addTurn('bot', greeting);

    // Turn 2: User response (Simulated)
    const userResponse1 = "Yes, this is Rajat. Why are you calling?";
    console.log(`User: ${userResponse1}`);
    bot.addTurn('user', userResponse1);

    // Turn 3: Bot explains dues
    const botResponse2 = `Thank you for confirming, Rajat. Your payment of ₹${borrower.amountDue} was due on ${borrower.dueDate}. It is now ${borrower.daysPastDue} days overdue. Can you please confirm when you will be making the payment?`;
    console.log(`Bot: ${botResponse2}`);
    bot.addTurn('bot', botResponse2);

    // Turn 4: User PTP
    const userResponse2 = "I apologize, I've had some technical issues. I will pay the full amount by this coming Friday, which is February 28th.";
    console.log(`User: ${userResponse2}`);
    bot.addTurn('user', userResponse2);

    // Turn 5: Bot confirmation
    const botResponse3 = "Thank you, Rajat. I have noted that you will pay ₹5000 by February 28th. Please ensure the payment is made to avoid further late fees. Have a great day!";
    console.log(`Bot: ${botResponse3}`);
    bot.addTurn('bot', botResponse3);

    // Final Structured JSON Extraction (Simulated)
    const finalOutput: CallStructuredOutput = {
        intent: "PromiseToPay",
        commitment_date: "2026-02-28",
        commitment_amount: "5000",
        callback_time: "",
        requires_escalation: false,
        call_outcome: "PTP_CAPTURED",
        confidence_score: 0.95
    };

    const result = bot.finalizeCall(finalOutput);
    console.log("\n--- Final Structured Output ---");
    console.log(JSON.stringify(result, null, 2));

    // Update CRM
    await crm.updatePtpStatus(borrower.id, result.commitment_date!, result.commitment_amount!);
    await crm.logOutcome(borrower.id, result.call_outcome, result.requires_escalation);
}

runDemo().catch(console.error);
