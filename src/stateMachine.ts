import { CallState, BorrowerData, CallStructuredOutput, Outcome } from './types';
import { getSystemPrompt } from './prompts';

export class VoiceBotStateMachine {
    private state: CallState;

    constructor(borrower: BorrowerData) {
        this.state = {
            borrower,
            turns: [],
            currentOutcome: 'IN_PROGRESS',
            isCallActive: true
        };
    }

    getInitialPrompt(): string {
        return getSystemPrompt(this.state.borrower);
    }

    addTurn(role: 'bot' | 'user', text: string) {
        this.state.turns.push({ role, text });
    }

    async processTurn(userInput: string): Promise<string> {
        this.addTurn('user', userInput);

        try {
            const { GoogleGenerativeAI } = await import('@google/generative-ai');
            const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

            // USE 'gemini-flash-latest' - confirmed working for this API key
            const model = genAI.getGenerativeModel({
                model: "gemini-flash-latest",
                systemInstruction: this.getInitialPrompt()
            });

            // Re-map turns to the format Gemini expects
            let history = this.state.turns.slice(0, -1).map(turn => ({
                role: turn.role === 'bot' ? 'model' : 'user',
                parts: [{ text: turn.text }]
            }));

            // Gemini Chat API REQUIRES history to start with a 'user' turn.
            // Our bot starts with a greeting (model). If so, we discard it from history
            // to ensure the session starts with a user message.
            if (history.length > 0 && history[0].role === 'model') {
                history = history.slice(1);
            }

            const chat = model.startChat({
                history: history,
            });

            const result = await chat.sendMessage(userInput);
            const responseText = result.response.text();

            this.addTurn('bot', responseText);
            return responseText;
        } catch (error: any) {
            console.error("CRITICAL Gemini Error:", error.message || error);
            if (error.response) {
                // If it's a fetch error with a body
                try {
                    const errorBody = await error.response.json();
                    console.error("Gemini Error Body:", JSON.stringify(errorBody, null, 2));
                } catch (e) { }
            }
            return "I apologize, I'm having trouble with the connection. Could you please repeat that?";
        }
    }

    finalizeCall(structuredOutput: CallStructuredOutput) {
        this.state.currentOutcome = structuredOutput.call_outcome as Outcome;
        this.state.isCallActive = false;
        return structuredOutput;
    }

    getState(): CallState {
        return this.state;
    }
}
