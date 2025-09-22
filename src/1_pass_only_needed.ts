/*
 * Use function approach to pass only needed values to functions.
 */

type Metadata = {
    price: number;
    currency: string;
}

function sanitizeText(text: string): string {
    return `sanitized text: ${text}`;
}

function detectLanguage(text: string): string {
    return text.length > 10 ? 'en' : 'nl';
}

function enrichMetadata(lang: string): Metadata {
    return {
        price: lang === 'en' ? 100 : 10,
        currency: 'EUR'
    }
}

const message = 'hello world';
const sanitizedText = sanitizeText(message);
const detectedLanguage = detectLanguage(sanitizedText);
const enrichedMetadata = enrichMetadata(detectedLanguage);

console.log(JSON.stringify(enrichedMetadata, null, 2));

/* Output:
{
  "price": 100,
  "currency": "EUR"
} */

// Cons: if a function later needs more context, its signature changes (propagates refactor).
function calculateMetadata(lang: string, amount: number): Metadata {
    return {
        price: (lang === 'en' ? 100 : 10) * amount,
        currency: 'EUR'
    }
}
const calculatedMetadata = calculateMetadata(detectedLanguage, message.length);
console.log(JSON.stringify(calculatedMetadata, null, 2));

/* Output:
{
  "price": 1100,
  "currency": "EUR"
} */

// Solution: pass the whole context to the step function
