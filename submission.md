# Submission: Inya Voice Collections Bot (FDE Role)

## 1. Collections Call Flow & Conversational Logic

The bot follows a structured multi-turn state machine designed to minimize collection latency while maintaining borrower rapport.

```mermaid
graph TD
    A[Start Call] --> B[Identity Verification]
    B -- Confirmed --> C[State Dues]
    B -- Wrong Person --> D[End Call / Log Invalid Contact]
    C --> E{Borrower Input}
    E -- Promise to Pay --> F[Capture Date & Amount]
    E -- Objection: Financial Difficulty --> G[Empathy & Escalation Check]
    E -- Objection: Wrong Number --> H[Apologize & End Call]
    E -- Objection: Call Back Later --> I[Schedule Callback]
    F --> J[Confirm & Close]
    G --> K[Log Needs Agent]
    I --> L[Log Callback Scheduled]
    J --> M[Update CRM & Hangup]
```

## 2. System Prompt & Intent Handling Structure

The bot uses a **Dynamic Modular Prompting** strategy. The system instruction (`src/prompts.ts`) is injected with real-time borrower data to personalize every interaction.

### Intent Handling
We use a robust Intent Classification framework:
- **`PromiseToPay`**: Extracts specific commitment metadata.
- **`WillPayLater`**: Differentiated from PTP if no date is fixed.
- **`FinancialDifficulty`**: Triggers empathy protocols and credit score impact warnings.
- **`DisputeAmount`**: Immediately flags for `DISPUTE_RAISED` outcome.

## 3. Outcome Mapping Framework

Every call is distilled into a structured JSON for seamless backend ingestion:

| Outcome | Trigger | Action |
| :--- | :--- | :--- |
| `PTP_CAPTURED` | Valid commitment date and amount provided. | Schedule payment reminder. |
| `CALLBACK_SCHEDULED` | User requested "Call back later" with timeframe. | Add to dialer queue for later. |
| `NEEDS_AGENT` | Complex objections or financial hardship. | Escalate to human recovery team. |
| `INVALID_CONTACT` | Confirmed as wrong number. | Mark contact as invalid in CRM. |
| `DISPUTE_RAISED` | Borrower disagrees with the amount. | Assign to billing resolution. |

## 4. Edge Case Handling Strategy

To ensure production-readiness, the bot implements several recovery strategies:

- **Silence/No Response**: If the user remains silent, the bot uses a gentle "Are you there?" prompt. If silence persists for 2 turns, it logs `NO_RESPONSE` and ends the call to save telephony costs.
- **Interruptions (Full-Duplex)**: Using Twilio's `<Gather>`, the bot immediately stops speaking when user speech is detected, ensuring a natural conversation flow.
- **Ambiguous Intents**: If Gemini's confidence score is low, the bot asks for clarification ("Could you please repeat the date you intend to pay?") rather than making assumptions.
- **Language Swapping**: The system prompt is instructed to handle code-switching (e.g., Hinglish) to accommodate multilingual borrowers.

## 5. Integration Approach

The architecture is designed for "Integration-First" deployment:
- **Telephony**: Standard Webhook integration via `voiceServer.ts` (Twilio/Vapi).
- **Backend API**: The `MockCrmService` provides a blueprint for real-world API calls to update PTP statuses and logs.
- **Stateless Execution**: The state machine can be easily adapted to use Redis for session management in a distributed environment.

## 6. Demo Execution

### 📁 GitHub Repository
[https://github.com/rajat2815/voice-collections-bot](https://github.com/rajat2815/voice-collections-bot)

### 🎥 Demo Video
[Watch Demo on Loom](https://www.loom.com/share/0fe1c1c191e04735a5710c94bf6ec92a)

### How to Run
1. **Interactive Demo (Real AI)**: `npm run interactive` 
   - *This uses real Gemini logic to process your typed responses dynamically.*
2. **Simulation (CLI)**: `npm run simulate`
   - *A fixed walkthrough of an ideal collection scenario.*
3. **Real Voice Call**: `npm run server` 
   - *Telephony bridge via Twilio (See walkthrough.md).*

---
**Candidate Note**: This solution prioritizes **Clean Architecture** (separating logic from transport) and **Compliance** (polite, non-aggressive negotiation), making it ready for scaling in a regulated NBFC environment.
