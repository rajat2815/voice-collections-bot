import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = twilio(accountSid, authToken);

async function makeCall() {
    const toNumber = process.env.TO_NUMBER; // Your personal verified number
    const fromNumber = process.env.TWILIO_PHONE_NUMBER || '+14476662083'; // Your Twilio number
    const callbackUrl = `${process.env.NGROK_URL}/voice`;

    if (!toNumber || !accountSid || !authToken) {
        console.error("❌ Missing required environment variables: TO_NUMBER, TWILIO_ACCOUNT_SID, or TWILIO_AUTH_TOKEN");
        return;
    }

    console.log(`🚀 Initiating outbound call to ${toNumber} from ${fromNumber}...`);
    console.log(`🔗 Webhook URL: ${callbackUrl}`);

    try {
        const call = await client.calls.create({
            url: callbackUrl,
            to: toNumber,
            from: fromNumber,
        });

        console.log(`✅ Call initiated! Call SID: ${call.sid}`);
    } catch (error) {
        console.error("❌ Error initiating call:", error);
    }
}

makeCall();
