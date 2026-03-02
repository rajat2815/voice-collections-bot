// Quick sanity check — verifies Gemini API key is working
// Run with: npx tsx src/testGemini.ts

import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

async function test() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
        const model = genAI.getGenerativeModel({
            model: 'gemini-flash-latest',
            systemInstruction: 'You are a helpful assistant.',
        });

        console.log('Testing Gemini connection...');
        const result = await model.generateContent('Hi');
        console.log('✅ Connected:', result.response.text());
    } catch (e: any) {
        console.error('❌ Gemini error:', e.message);
    }
}

test();
