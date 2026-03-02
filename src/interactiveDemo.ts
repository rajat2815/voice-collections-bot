// Terminal-based demo — type as the borrower, get real Gemini responses
// Run with: npm run interactive

import * as readline from 'readline';
import dotenv from 'dotenv';
import { MockCrmService } from './mockCrm';
import { VoiceBotStateMachine } from './stateMachine';

dotenv.config();

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

async function startInteractiveChat(): Promise<void> {
    if (!process.env.GEMINI_API_KEY) {
        console.error('❌ GEMINI_API_KEY missing in .env');
        process.exit(1);
    }

    const crm = new MockCrmService();
    const borrower = await crm.getBorrowerData('1');

    if (!borrower) return;

    const bot = new VoiceBotStateMachine(borrower);

    console.log('\n--- 🤖 Inya Voice Bot: Interactive Demo ---');
    console.log("--- Type as the borrower. Type 'exit' to hang up. ---\n");

    // Bot opens the call
    const opening = `Hello, am I speaking with ${borrower.name}? This is Inya Collections regarding your overdue EMI of ₹${borrower.amountDue}.`;
    console.log(`Bot: ${opening}`);
    bot.addTurn('bot', opening);

    // Loop through turns until call ends
    const nextTurn = (): void => {
        rl.question('You: ', async (input: string) => {
            if (input.toLowerCase() === 'exit') {
                console.log('\nCall ended.');
                rl.close();
                return;
            }

            console.log('... (thinking)');
            const reply = await bot.processTurn(input);
            console.log(`Bot: ${reply}`);

            if (!bot.getState().isCallActive) {
                console.log('\n--- Call Finalized ---');
                console.log(JSON.stringify(bot.getState().currentOutcome, null, 2));
                rl.close();
            } else {
                nextTurn();
            }
        });
    };

    nextTurn();
}

startInteractiveChat();
