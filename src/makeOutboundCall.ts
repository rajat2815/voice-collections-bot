// Triggers an outbound call via Twilio — points Twilio to the /voice webhook
// Run with: npm run call

import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = twilio(accountSid, authToken);

async function makeCall() {
    const toNumber = process.env.TO_NUMBER;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER || '+14476662083';
    const webhookUrl = `${process.env.NGROK_URL}/voice`;

    if (!toNumber || !accountSid || !authToken) {
        console.error('❌ Missing env vars: TO_NUMBER, TWILIO_ACCOUNT_SID, or TWILIO_AUTH_TOKEN');
        return;
    }

    console.log(`🚀 Calling ${toNumber} from ${fromNumber}...`);
    console.log(`🔗 Webhook: ${webhookUrl}`);

    try {
        const call = await client.calls.create({
            url: webhookUrl,
            to: toNumber,
            from: fromNumber,
        });
        console.log(`✅ Call started — SID: ${call.sid}`);
    } catch (error) {
        console.error('❌ Call failed:', error);
    }
}

makeCall();
