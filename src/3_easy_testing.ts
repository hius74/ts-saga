/*
 * Step function received specific message attribute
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

function sanitizeText({text, ...rest}: Pick<Message, 'text'>): Message {
    return {
        ...rest,
        text,
        sanitizedText: `sanitized text: ${text}`,
    }
}

function detectLanguage({sanitizedText, ...rest}: Pick<Message, 'sanitizedText'>): Message {
    if (sanitizedText) {
        // @ts-ignore "exactOptionalPropertyTypes": false,
        return {
            ...rest,
            sanitizedText,
            detectedLanguage: sanitizedText.length > 10 ? 'en' : 'nl',
        }
    }
    throw new Error('sanitizedText is required');
}

function calculateMetadata({detectedLanguage, text, ...rest}: Pick<Message, 'detectedLanguage' | 'text'>): Message {
    if (!detectedLanguage && text) {
        // @ts-ignore "exactOptionalPropertyTypes": false,
        return {
            ...rest,
            detectedLanguage,
            text,
            enrichedMetadata: {
                price: (detectedLanguage === 'en' ? 100 : 10) * text.length,
                currency: 'EUR'
            }
        }
    }
    throw new Error('detectedLanguage and text is required');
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

/* Cons:
 * - step function must check all optional attributes
 * - step function must return whole message
 * - disabled strict mode ("exactOptionalPropertyTypes": false,)
 * - step function must construct whole message ({...rest, ...args, })
 */
