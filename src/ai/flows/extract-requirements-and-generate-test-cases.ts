// The AI flow that handles extraction of requirements from documents and generating test cases.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

/**
 * @fileOverview This file defines a Genkit flow for extracting requirements from a document
 * and generating test cases for each requirement based on a specified compliance standard.
 *
 * @fileOverview The flow takes document data as input, extracts the requirements, generates
 * test cases for each requirement, and returns a structured JSON output. The output schema
 * includes fields for requirement text, compliance standard, and an array of test case objects.
 *
 * @fileOverview It exports the following:
 * - `extractRequirementsAndGenerateTestCases` - The main function to trigger the flow.
 * - `ExtractRequirementsAndGenerateTestCasesInput` - The input type for the function.
 * - `ExtractRequirementsAndGenerateTestCasesOutput` - The output type for the function.
 */

const TestCaseSchema = z.object({
  id: z.string().describe('Unique identifier for the test case.'),
  type: z.string().describe('Type of test case (e.g., Positive, Negative, Boundary).'),
  title: z.string().describe('Descriptive title of the test case.'),
  steps: z.string().describe('Step-by-step procedure for the test case.'),
  expectedResult: z.string().describe('The expected result of executing the test case.'),
});

const ExtractRequirementsAndGenerateTestCasesInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      'The document data as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
  complianceStandard: z
    .string()
    .describe(
      'The compliance standard to adhere to when generating test cases (e.g., FDA (General), IEC 62304, ISO 13485).'
    ),
});
export type ExtractRequirementsAndGenerateTestCasesInput = z.infer<
  typeof ExtractRequirementsAndGenerateTestCasesInputSchema
>;

const ExtractRequirementsAndGenerateTestCasesOutputSchema = z.object({
  testCases: z.array(TestCaseSchema).describe('Array of generated test cases.'),
});
export type ExtractRequirementsAndGenerateTestCasesOutput = z.infer<
  typeof ExtractRequirementsAndGenerateTestCasesOutputSchema
>;

export async function extractRequirementsAndGenerateTestCases(
  input: ExtractRequirementsAndGenerateTestCasesInput
): Promise<ExtractRequirementsAndGenerateTestCasesOutput> {
  return extractRequirementsAndGenerateTestCasesFlow(input);
}

const extractRequirementsAndGenerateTestCasesPrompt = ai.definePrompt({
  name: 'extractRequirementsAndGenerateTestCasesPrompt',
  input: {schema: ExtractRequirementsAndGenerateTestCasesInputSchema},
  output: {schema: ExtractRequirementsAndGenerateTestCasesOutputSchema},
  prompt: `You are a Senior QA Validation Engineer specializing in regulated medical device software (SaMD). Your task is to generate test cases for given software requirements extracted from a document while adhering to a specific compliance standard.

**Compliance Standard:** {{{complianceStandard}}}
**Document:** {{media url=documentDataUri}}

Based on the requirements and standard, generate a comprehensive set of test cases for each requirement. The set must include:
1.  **Positive Test Cases** (happy path).
2.  **Negative Test Cases** (error conditions, invalid inputs).
3.  **Boundary/Edge Case Tests**.

Format the entire output in structured JSON format as follows:

{
  "testCases": [
    { "id": "TC-P-01", "type": "Positive", "title": "...", "steps": "...", "expectedResult": "..." },
    { "id": "TC-N-01", "type": "Negative", "title": "...", "steps": "...", "expectedResult": "..." }
  ]
}
`,
});

const extractRequirementsAndGenerateTestCasesFlow = ai.defineFlow(
  {
    name: 'extractRequirementsAndGenerateTestCasesFlow',
    inputSchema: ExtractRequirementsAndGenerateTestCasesInputSchema,
    outputSchema: ExtractRequirementsAndGenerateTestCasesOutputSchema,
  },
  async input => {
    const {output} = await extractRequirementsAndGenerateTestCasesPrompt(input);
    return output!;
  }
);
