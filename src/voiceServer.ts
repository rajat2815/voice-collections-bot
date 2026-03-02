// Fastify server that handles Twilio voice webhooks for the collections bot
// Run with: npm run server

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

// In-memory session store (swap with Redis for production)
const sessions = new Map<string, VoiceBotStateMachine>();

// Called by Twilio when a call first connects — starts the bot session
fastify.post('/voice', async (request, reply) => {
    const twiml = new VoiceResponse();
    const borrower = await crm.getBorrowerData('1'); // TODO: look up by 'From' number

    if (!borrower) {
        twiml.say("We couldn't find your account. Please call us back during business hours.");
        twiml.hangup();
        return reply.type('text/xml').send(twiml.toString());
    }

    const bot = new VoiceBotStateMachine(borrower);
    const greeting = `Hello, am I speaking with ${borrower.name}? This is Inya Collections regarding your overdue payment of ₹${borrower.amountDue}.`;

    bot.addTurn('bot', greeting);

    const callSid = (request.body as any).CallSid;
    if (callSid) sessions.set(callSid, bot);

    twiml.say(greeting);
    twiml.gather({
        input: ['speech'],
        action: '/respond',
        method: 'POST',
        language: 'en-IN',
        speechTimeout: 'auto',
    });

    return reply.type('text/xml').send(twiml.toString());
});

// Called by Twilio each time the borrower finishes speaking
fastify.post('/respond', async (request, reply) => {
    const twiml = new VoiceResponse();
    const body = request.body as any;
    const speechResult: string | undefined = body.SpeechResult;

    if (!speechResult) {
        twiml.say("I didn't catch that. Could you please repeat?");
        twiml.redirect('/voice');
        return reply.type('text/xml').send(twiml.toString());
    }

    const callSid: string = body.CallSid;
    let bot = sessions.get(callSid);

    // Reinitialise session if missing (e.g. after server restart)
    if (!bot) {
        const borrower = await crm.getBorrowerData('1');
        bot = new VoiceBotStateMachine(borrower!);
        sessions.set(callSid, bot);
    }

    const botReply = await bot.processTurn(speechResult);
    twiml.say(botReply);

    if (bot.getState().isCallActive) {
        twiml.gather({
            input: ['speech'],
            action: '/respond',
            method: 'POST',
            language: 'en-IN',
            speechTimeout: 'auto',
        });
    } else {
        sessions.delete(callSid);
        twiml.hangup();
    }

    return reply.type('text/xml').send(twiml.toString());
});

const start = async (): Promise<void> => {
    try {
        const port = Number(process.env.PORT) || 3000;
        await fastify.listen({ port, host: '0.0.0.0' });
        console.log(`✅ Server running at http://localhost:${port}`);
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};

start();
