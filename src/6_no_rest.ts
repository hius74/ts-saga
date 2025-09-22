/**
 * Step function without rest parameter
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

function sanitizeText({text}: Pick<Message, 'text'>): Pick<Message, 'sanitizedText'>{
    return {
        sanitizedText: `sanitized text: ${text}`
    };
}

function detectLanguage({sanitizedText}: Pick<Message, 'sanitizedText'>): Pick<Message, 'detectedLanguage'> {
    return {
        detectedLanguage: sanitizedText.length > 10 ? 'en' : 'nl',
    }
}

function calculateMetadata({detectedLanguage, text}: Pick<Message, 'detectedLanguage' | 'text'>): Pick<Message, 'enrichedMetadata'> {
    return {
        enrichedMetadata: {
            price: (detectedLanguage === 'en' ? 100 : 10) * text.length,
            currency: 'EUR'
        }
    }
}

// Step function type
type Step<Input, Output> = (msg: Input) => Output;

// FP-TS likes to use a pipeline
function pipe3<Input, Output1, Output2, Output3>(msg: Input, s1: Step<Input, Output1>, s2: Step<Input & Output1, Output2>, s3: Step<Input & Output1 & Output2, Output3>):
    Input & Output1 & Output2 & Output3 {
    const r1 = { ...msg, ...s1(msg) };
    const r2 = { ...r1, ...s2(r1) };
    return {...r2, ...s3(r2)};
}

const message = {
    text: 'hello world',
};

const result = pipe3(message, sanitizeText, detectLanguage, calculateMetadata);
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

// Cons: step function can modify input parameters (side effect)
function sanitizeAndUpdateText({text}: {text: string}){
    return {
        text: 'xxx',
        sanitizedText: `sanitized text: ${text}`
    };
}
const result2 = pipe3(message, sanitizeAndUpdateText, detectLanguage, calculateMetadata);
console.log(JSON.stringify(result2, null, 2));

/* Output
{
  "text": "xxx",
  "sanitizedText": "sanitized text: hello world",
  "detectedLanguage": "en",
  "enrichedMetadata": {
    "price": 300,
    "currency": "EUR"
  }
} */

// Transliterate errors...
// Change message sequence
//pipe3(message, detectLanguage, sanitizeText, calculateMetadata);
//pipe3(message, sanitizeText, calculateMetadata, detectLanguage);
