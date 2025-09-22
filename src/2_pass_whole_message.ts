/*
 * Step function used whole message as input.
 */
type Metadata = {
    price: number;
    currency: string;
}

type Message = {
    // Initial data when start process messages
    text: string;
    // Additional data after process messages in each step
    sanitizedText?: string;
    detectedLanguage?: string;
    enrichedMetadata?: Metadata;
}

function sanitizeText(message: Message): Message {
    return {
        ...message,
        sanitizedText: `sanitized text: ${message.text}`,
    }
}

function detectLanguage(message: Message): Message {
    return {
        ...message,
        detectedLanguage: message.text.length > 10 ? 'en' : 'nl',
    }
}

function calculateMetadata(message: Message): Message {
    return {
        ...message,
        enrichedMetadata: {
            price: (message.detectedLanguage === 'en' ? 100 : 10) * message.text.length,
            currency: 'EUR'
        }
    }
}

const message:Message = {
    text: 'hello world',
};
const sanitizedText = sanitizeText(message);
const detectedLanguage = detectLanguage(sanitizedText);
const enrichedMetadata = calculateMetadata(detectedLanguage);

console.log(JSON.stringify(enrichedMetadata, null, 2));

/* Output
{
  "text": "hello world",
  "sanitizedText": "sanitized text: hello world",
  "detectedLanguage": "en",
  "enrichedMetadata": {
    "price": 1100,
    "currency": "EUR"
  }
} */

// Cons: harder to test. Step function recevied general message and must return general message.
// function calculateMetadata(message: Message): Message {...}
