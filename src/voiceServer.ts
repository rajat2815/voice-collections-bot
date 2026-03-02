import Fastify from 'fastify';
import formbody from '@fastify/formbody';
import twilio from 'twilio';
import dotenv from 'dotenv';
import { MockCrmService } from './mockCrm';
import { VoiceBotStateMachine } from './stateMachine';

dotenv.config();

const fastify = Fastify({ logger: true });
fastify.register(formbody);

const crm = new MockCrmService();
const VoiceResponse = twilio.twiml.VoiceResponse;

// Session map to persist state between turns (Real apps would use Redis)
const sessions = new Map<string, VoiceBotStateMachine>();

/**
 * Handle incoming calls or outbound call webhooks from Twilio
 */
fastify.post('/voice', async (request, reply) => {
    console.log(`>>> Incoming Call Request: ${JSON.stringify(request.body)}`);
    const twiml = new VoiceResponse();

    // In a real scenario, we would look up the borrower by phone number (request.body['From'])
    const borrower = await crm.getBorrowerData('1');

    if (!borrower) {
        twiml.say("Sorry, we couldn't find your records. Goodbye.");
        twiml.hangup();
        return reply.type('text/xml').send(twiml.toString());
    }

    const bot = new VoiceBotStateMachine(borrower);
    const initialGreeting = `Hello, am I speaking with ${borrower.name}? This is Inya Collections regarding your overdue payment of ₹${borrower.amountDue}.`;

    bot.addTurn('bot', initialGreeting);

    // Store session
    const callSid = (request.body as any).CallSid;
    if (callSid) sessions.set(callSid, bot);

    twiml.say(initialGreeting);

    // Capture user response using Twilio <Gather>
    twiml.gather({
        input: ['speech'],
        action: '/respond',
        method: 'POST',
        language: 'en-IN',
        speechTimeout: 'auto'
    });

    return reply.type('text/xml').send(twiml.toString());
});

/**
 * Handle user responses collected by <Gather>
 */
fastify.post('/respond', async (request, reply) => {
    console.log(`>>> Incoming Respond Request: ${JSON.stringify(request.body)}`);
    const twiml = new VoiceResponse();
    const speechResult = (request.body as any).SpeechResult;

    if (!speechResult) {
        twiml.say("I didn't catch that. Could you please repeat?");
        twiml.redirect('/voice');
        return reply.type('text/xml').send(twiml.toString());
    }

    const callSid = (request.body as any).CallSid;
    let bot = sessions.get(callSid);

    if (!bot) {
        // Fallback if session missed (re-init)
        const borrower = await crm.getBorrowerData('1');
        bot = new VoiceBotStateMachine(borrower!);
        sessions.set(callSid, bot);
    }

    // Process turn with Gemini
    const botResponse = await bot.processTurn(speechResult);
    twiml.say(botResponse);

    // Continue gathering if call is still active
    if (bot.getState().isCallActive) {
        twiml.gather({
            input: ['speech'],
            action: '/respond',
            method: 'POST',
            language: 'en-IN',
            speechTimeout: 'auto'
        });
    } else {
        twiml.hangup();
    }

    return reply.type('text/xml').send(twiml.toString());
});

const start = async () => {
    try {
        const port = Number(process.env.PORT) || 3000;
        await fastify.listen({ port, host: '0.0.0.0' });
        console.log(`Server is running at http://localhost:${port}`);
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};

start();
