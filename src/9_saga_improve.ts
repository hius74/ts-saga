/**
 * Saga pattern: support rollback if some steps failed.
 */

type Message = {
    // Initial data when start process messages
    text: string;
    // Return infor from steps
    step1: string;
    step2: number;
    step3: boolean;
}

// Base StepFunction Error
class StepError extends Error {
    public readonly cause: Error | undefined;
    constructor(message: string, e?: Error) {
        super(message);
        this.cause = e;
        this.name = 'StepError';
        Object.setPrototypeOf(this, StepError.prototype);
    }
}

function step1({text}: Pick<Message, 'text'>): Pick<Message, 'step1'>{
    console.log(`Step 1. text: ${text}`);
    //throw new StepError('Error in step 1');
    return {
        step1: `step_1_${text}`
    };
}

function step1reverse({text, step1}: Pick<Message, 'text' | 'step1'>, err: StepError): void {
    console.log(`Undo step 1: text: ${text}, step 1 result: ${step1}, ${err.message}`);
}

function step2({step1}: Pick<Message, 'step1'>): Pick<Message, 'step2'>{
    console.log(`Step 2. step 1: ${step1}`);
    //throw new StepError('Error in step 2');
    return {
        step2: step1.length * 10
    };
}

function step2reverse({text, step2}: Pick<Message, 'text' | 'step2'>, err: Error): void {
    console.log(`Undo step 2. text: ${text}, step 2 result: ${step2}, ${err.message}`);
}

function step3({step1, step2}: Pick<Message, 'step1' |'step2'>): Pick<Message, 'step3'>{
    console.log(`Step 3. step1: ${step1}, step 2: ${step2}`);
    throw new StepError('Error in step 3');
    /*return {
        step3: step1.startsWith('Step') || step2 > 100,
    };*/
}

// Step Forward function type
type StepForward<Input, Output> = (msg: Readonly<Input>) => Output;
type StepReverse<Input, Exception> = (msg: Readonly<Input>, e: Readonly<Exception>) => void;
type Step<Input, Output, Exception extends StepError> = {
    step: StepForward<Input, Output>,
    reverse?: StepReverse<Input & Output, Exception>,
};

function pipe1<Input, Output1>(msg: Input, s1: StepForward<Input, Exclude<Output1, Input>>): Input & Output1 {
    return {
        ...msg,
        ...s1(msg),
    }
}

function pipe2<Input, Output1, Output2>(msg: Input,
                                        s1: Step<Input, Exclude<Output1, Input>, StepError>,
                                        s2: StepForward<Input & Output1, Exclude<Output2, Input & Output1>>):
         Input & Output1 & Output2 {
    const r1 = { ...msg, ...s1.step(msg) };
    try {
        return { ...r1, ...s2(r1) };
    } catch (e) {
        if (s1.reverse) {
            const exc: StepError = e instanceof StepError ? e : new StepError((e as Error).message);
            s1.reverse(r1, exc);
        }
        throw e;
    }
}

function pipe3<Input, Output1, Output2, Output3>(msg: Input,
                                        s1: Step<Input, Exclude<Output1, Input>, StepError>,
                                        s2: Step<Input & Output1, Exclude<Output2, Input & Output1>, StepError>,
                                        s3: StepForward<Input & Output1 & Output2, Exclude<Output3, Input & Output1 & Output2>>):
    Input & Output1 & Output2 & Output3 {
    const r1 = { ...msg, ...s1.step(msg) };
    try {
        const r2 = { ...r1, ...s2.step(r1) };
        try {
            return { ...r2, ...s3(r2) };
        } catch (e) {
            if (s2.reverse) {
                const exc: StepError = e instanceof StepError ? e : new StepError((e as Error).message);
                s2.reverse(r2, exc);
            }
            throw e;
        }
    } catch (e) {
        if (s1.reverse) {
            const exc: StepError = e instanceof StepError ? e : new StepError((e as Error).message);
            s1.reverse(r1, exc);
        }
        throw e;
    }
}
const message = {
    text: 'hello world',
};
const result: Message = pipe3(
    message,
    {step: step1, reverse: step1reverse},
    {step: step2, reverse: step2reverse},
    step3);
console.log(JSON.stringify(result, null, 2));

// Transliterate errors...

// Change message sequence
//pipe3(message, {step: step2, reverse: step1reverse}, {step: step1, reverse: step2reverse}, step3);
//pipe3(message, {step: step1, reverse: step2reverse}, {step: step2, reverse: step2reverse}, step3);

// Update step function argument
function step1update({text}: Pick<Message, 'text'>) {
    return {
        text: 'xxx',
        step1: `step_1_${text}`
    };
}
//pipe3(message, {step: step1update, reverse: step1reverse}, {step: step2, reverse: step2reverse}, step3);

// Full message complete with mandatory fields
//const temp: Message & {foo: 'bar'} = pipe3(message, {step: step1, reverse: step1reverse}, {step: step2, reverse: step2reverse}, step3);

// reverse function can operate only on available in this step fields
function step1reverseExt({step2}: Pick<Message, 'step2'>, err: StepError): void {}
//pipe3(message, {step: step1, reverse: step1reverseExt}, {step: step2, reverse: step2reverse}, step3);
