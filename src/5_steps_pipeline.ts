/*
 * Pipline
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

// Step function type
type Step<Input, Output> = (msg: Input) => Output;

// FP-TS likes to use a pipeline
function pipe3<Input, Output1, Output2, Output3>(msg: Input, s1: Step<Input, Output1>, s2: Step<Output1, Output2>, s3: Step<Output2, Output3>): Output3 {
    return s3(s2(s1(msg)));
}

const message = {
    text: 'hello world',
};
const result = pipe3(message, sanitizeText, detectLanguage, calculateMetadata);
console.log(JSON.stringify(result, null, 2));

/* Output
{
  "sanitizedText": "sanitized text: hello world",
  "detectedLanguage": "en",
  "text": "hello world",
  "enrichedMetadata": {
    "price": 1100,
    "currency": "EUR"
  }
} */

// Cons: every Step function must return {...rest, }

// Transliterate errors...
// Change message sequence
//pipe3(message, detectLanguage, sanitizeText, calculateMetadata);
//pipe3(message, sanitizeText, calculateMetadata, detectLanguage);
