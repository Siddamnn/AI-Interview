'use server';

/**
 * @fileOverview A flow to analyze the user's response to an interview question and provide feedback.
 *
 * - analyzeUserResponse - A function that handles the analysis of the user's response.
 * - AnalyzeUserResponseInput - The input type for the analyzeUserResponse function.
 * - AnalyzeUserResponseOutput - The return type for the analyzeUserResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUserResponseInputSchema = z.object({
  question: z.string().describe('The interview question that was asked.'),
  answer: z.string().describe('The user\u2019s answer to the question.'),
  resume: z
    .string()
    .describe(
      "The user's resume, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  jobDescription: z.string().describe('The job description content.'),
});

export type AnalyzeUserResponseInput = z.infer<typeof AnalyzeUserResponseInputSchema>;

const AnalyzeUserResponseOutputSchema = z.object({
  feedback: z.string().describe('Feedback on the user\u2019s answer.'),
});

export type AnalyzeUserResponseOutput = z.infer<typeof AnalyzeUserResponseOutputSchema>;

export async function analyzeUserResponse(input: AnalyzeUserResponseInput): Promise<AnalyzeUserResponseOutput> {
  return analyzeUserResponseFlow(input);
}

const analyzeUserResponsePrompt = ai.definePrompt({
  name: 'analyzeUserResponsePrompt',
  input: {schema: AnalyzeUserResponseInputSchema},
  output: {schema: AnalyzeUserResponseOutputSchema},
  prompt: `You are an expert interview analyst. You are helping a candidate improve their interview skills.

  Analyze the candidate's answer to the question, considering their resume and the job description. Provide brief, constructive feedback.

  Interview Question: {{{question}}}
  Candidate's Answer: {{{answer}}}
  Candidate's Resume: {{media url=resume}}
  Job Description: {{{jobDescription}}}

  Feedback: `,
});

const analyzeUserResponseFlow = ai.defineFlow(
  {
    name: 'analyzeUserResponseFlow',
    inputSchema: AnalyzeUserResponseInputSchema,
    outputSchema: AnalyzeUserResponseOutputSchema,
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
              `analyzeUserResponse: prompt failed after ${attempt + 1} attempt(s): ${err?.message ?? String(err)}`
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
            `analyzeUserResponse: transient error (status=${status}) - retrying in ${backoff}ms (attempt ${attempt + 1} of ${retries})`
          );
          await new Promise(r => setTimeout(r, backoff));
        }
      }

      // Should never reach here, but keep TS happy
      throw new Error('analyzeUserResponse: exhausted retries');
    }

    const {output} = await callWithRetry(() => analyzeUserResponsePrompt(input), {
      retries: 3,
      initialDelayMs: 500,
    });

    return output!;
  }
);
