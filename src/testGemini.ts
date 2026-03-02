import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

async function test() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
        console.log("Checking gemini-flash-latest...");
        const model = genAI.getGenerativeModel({
            model: "gemini-flash-latest",
            systemInstruction: "You are a helpful assistant."
        });
        const result = await model.generateContent("Hi");
        console.log("Success with gemini-flash-latest:", result.response.text());
    } catch (e: any) {
        console.error("Error with gemini-flash-latest:", e.message);
    }
}

test();
