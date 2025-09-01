'use server';

/**
 * @fileOverview A flow to generate relevant interview questions based on a resume and job description.
 *
 * - generateInterviewQuestion - A function that generates an interview question.
 * - GenerateInterviewQuestionInput - The input type for the generateInterviewQuestion function.
 * - GenerateInterviewQuestionOutput - The return type for the generateInterviewQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInterviewQuestionInputSchema = z.object({
  resume: z
    .string()
    .describe(
      "The user's resume, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  jobDescription: z.string().describe('The text content of the job description.'),
  previousQuestionsAndAnswers: z.string().describe('The previous questions and answers in the interview, as a single string.'),
});
export type GenerateInterviewQuestionInput = z.infer<
  typeof GenerateInterviewQuestionInputSchema
>;

const GenerateInterviewQuestionOutputSchema = z.object({
  question: z.string().describe('The generated interview question.'),
  analysis: z.string().describe('Brief analysis of the user\'s response.'),
});
export type GenerateInterviewQuestionOutput = z.infer<
  typeof GenerateInterviewQuestionOutputSchema
>;

export async function generateInterviewQuestion(
  input: GenerateInterviewQuestionInput
): Promise<GenerateInterviewQuestionOutput> {
  return generateInterviewQuestionFlow(input);
}

const generateInterviewQuestionPrompt = ai.definePrompt({
  name: 'generateInterviewQuestionPrompt',
  input: {schema: GenerateInterviewQuestionInputSchema},
  output: {schema: GenerateInterviewQuestionOutputSchema},
  prompt: `You are an interviewer. Generate one interview question based on the provided resume, job description, and previous questions and answers. Keep the responses friendly and approachable.

Resume:
{{media url=resume}}

Job Description:
{{jobDescription}}

Previous Questions and Answers:
{{previousQuestionsAndAnswers}}

Make sure each question is distinct and relevant to the job description and tailored to the candidate's resume.
Your response should follow this JSON schema: {\"question\": \"the question\", \"analysis\": \"brief analysis of the candidate\'s response\"}`,
});

const generateInterviewQuestionFlow = ai.defineFlow(
  {
    name: 'generateInterviewQuestionFlow',
    inputSchema: GenerateInterviewQuestionInputSchema,
    outputSchema: GenerateInterviewQuestionOutputSchema,
  },
  async input => {
    // Helper: call the prompt with retries for transient errors (503, 429, 502, 504)
    async function callWithRetry<T>(
      fn: () => Promise<T>,
      options: {retries?: number; initialDelayMs?: number} = {}
    ): Promise<T> {
      const {retries = 3, initialDelayMs = 500} = options;

      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          return await fn();
        } catch (err: any) {
          const status = err?.status ?? err?.statusCode ?? err?.code;
          const isTransient = [429, 502, 503, 504].includes(Number(status));

          // If we're out of attempts or it's not transient, rethrow
          if (attempt === retries || !isTransient) {
            // Attach attempt info for easier debugging
            const enhanced = new Error(
              `generateInterviewQuestion: prompt failed after ${attempt + 1} attempt(s): ${err?.message ?? String(err)}`
            );
            // Copy useful properties if present
            (enhanced as any).original = err;
            (enhanced as any).status = status;
            throw enhanced;
          }

          // Exponential backoff with jitter
          const backoff = Math.round(
            initialDelayMs * Math.pow(2, attempt) * (0.75 + Math.random() * 0.5)
          );
          // eslint-disable-next-line no-console
          console.warn(
            `generateInterviewQuestion: transient error (status=${status}) - retrying in ${backoff}ms (attempt ${attempt + 1} of ${retries})`
          );
          await new Promise(r => setTimeout(r, backoff));
        }
      }

      // Should never reach here, but keep TS happy
      throw new Error('generateInterviewQuestion: exhausted retries');
    }

    const {output} = await callWithRetry(() => generateInterviewQuestionPrompt(input), {
      retries: 3,
      initialDelayMs: 500,
    });

    return output!;
  }
);
