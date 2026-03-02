// Core conversation engine — one instance per active call
import { CallState, BorrowerData, CallStructuredOutput, Outcome } from './types';
import { getSystemPrompt } from './prompts';

export class VoiceBotStateMachine {
    private state: CallState;

    constructor(borrower: BorrowerData) {
        this.state = {
            borrower,
            turns: [],
            currentOutcome: 'IN_PROGRESS',
            isCallActive: true,
        };
    }

    getInitialPrompt(): string {
        return getSystemPrompt(this.state.borrower);
    }

    // Append a turn to the conversation history
    addTurn(role: 'bot' | 'user', text: string): void {
        this.state.turns.push({ role, text });
    }

    // Send borrower's input to Gemini and return the bot's reply
    async processTurn(userInput: string): Promise<string> {
        this.addTurn('user', userInput);

        try {
            const { GoogleGenerativeAI } = await import('@google/generative-ai');
            const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

            const model = genAI.getGenerativeModel({
                model: 'gemini-flash-latest',
                systemInstruction: this.getInitialPrompt(),
            });

            // Convert internal turn format to what Gemini expects
            let history = this.state.turns.slice(0, -1).map(turn => ({
                role: turn.role === 'bot' ? 'model' : 'user',
                parts: [{ text: turn.text }],
            }));

            // Gemini requires history to start with a user turn — drop any leading bot greeting
            if (history.length > 0 && history[0].role === 'model') {
                history = history.slice(1);
            }

            const chat = model.startChat({ history });
            const result = await chat.sendMessage(userInput);
            const responseText = result.response.text();

            this.addTurn('bot', responseText);
            return responseText;
        } catch (error: any) {
            console.error('Gemini error:', error.message || error);
            return "I'm having a bit of trouble on my end. Could you please repeat that?";
        }
    }

    // Mark the call as done and store the final outcome
    finalizeCall(structuredOutput: CallStructuredOutput): CallStructuredOutput {
        this.state.currentOutcome = structuredOutput.call_outcome as Outcome;
        this.state.isCallActive = false;
        return structuredOutput;
    }

    getState(): CallState {
        return this.state;
    }
}
