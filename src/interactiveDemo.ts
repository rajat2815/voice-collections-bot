import * as readline from 'readline';
import { MockCrmService } from './mockCrm';
import { VoiceBotStateMachine } from './stateMachine';
import dotenv from 'dotenv';

dotenv.config();

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function startInteractiveChat() {
    if (!process.env.GEMINI_API_KEY) {
        console.error("❌ Error: GEMINI_API_KEY is missing in .env file.");
        process.exit(1);
    }

    const crm = new MockCrmService();
    const borrower = await crm.getBorrowerData('1');

    if (!borrower) return;

    const bot = new VoiceBotStateMachine(borrower);

    console.log("\n--- 🤖 Inya Voice Bot: Interactive Terminal Demo ---");
    console.log("--- Type 'exit' to end the call ---\n");

    // Initial Bot Turn
    const welcome = `Hello, am I speaking with ${borrower.name}? This is Inya Collections regarding your overdue EMI of ₹${borrower.amountDue}.`;
    console.log(`Bot: ${welcome}`);
    bot.addTurn('bot', welcome);

    const askQuestion = () => {
        rl.question('You: ', async (userInput) => {
            if (userInput.toLowerCase() === 'exit') {
                console.log("\nCall ended by user.");
                rl.close();
                return;
            }

            console.log("... (Bot is thinking)");
            const botResponse = await bot.processTurn(userInput);
            console.log(`Bot: ${botResponse}`);

            if (!bot.getState().isCallActive) {
                console.log("\n--- Call Finalized ---");
                console.log(JSON.stringify(bot.getState().currentOutcome, null, 2));
                rl.close();
            } else {
                askQuestion();
            }
        });
    };

    askQuestion();
}

startInteractiveChat();
