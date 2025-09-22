/*
 * Try to solve step order problem with TypeScript on Transliteration Time
 * Let TypeScript check types of arguments and return values of step functions
 */
type Metadata = {
    price: number;
    currency: string;
}

type Message = {
    // Initial data when start process messages
    text: string;
    // Additional data after process messages in each step
    // Mandatory now (used for typechecking to step functions)
    sanitizedText: string;
    detectedLanguage: string;
    enrichedMetadata: Metadata;
}

function sanitizeText<T>({text, ...rest}: Pick<Message, 'text'> & T){
    return {
        ...rest,
        text,
        sanitizedText: `sanitized text: ${text}`
    };
}

function detectLanguage<T>({sanitizedText, ...rest}: Pick<Message, 'sanitizedText'> & T) {
    return {
        ...rest,
        sanitizedText,
        detectedLanguage: sanitizedText.length > 10 ? 'en' : 'nl',
    }
}

function calculateMetadata<T>({detectedLanguage, text, ...rest}: Pick<Message, 'detectedLanguage' | 'text'> & T) {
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

const message = {
    text: 'hello world',
};
const result = calculateMetadata(detectLanguage(sanitizeText(message)));
console.log(JSON.stringify(result, null, 2));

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

// Transliterate errors...
// Change message sequence
//calculateMetadata(sanitizeText(detectLanguage(message)));
//detectLanguage(calculateMetadata(sanitizeText(message)));
