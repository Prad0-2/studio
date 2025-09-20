'use server';
/**
 * @fileOverview Generates test cases from a software requirement based on a selected compliance standard.
 *
 * - generateTestCasesFromRequirement - A function that generates test cases from a software requirement.
 * - GenerateTestCasesFromRequirementInput - The input type for the generateTestCasesFromRequirement function.
 * - GenerateTestCasesFromRequirementOutput - The return type for the generateTestCasesFromRequirement function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ComplianceStandardSchema = z.enum(['FDA (General)', 'IEC 62304', 'ISO 13485']);

const GenerateTestCasesFromRequirementInputSchema = z.object({
  requirementText: z.string().describe('The software requirement to generate test cases for.'),
  complianceStandard: ComplianceStandardSchema.describe('The compliance standard to adhere to.'),
});
export type GenerateTestCasesFromRequirementInput = z.infer<typeof GenerateTestCasesFromRequirementInputSchema>;

const TestCaseSchema = z.object({
    id: z.string().describe('A unique identifier for the test case (e.g., TC-P-01).'),
    type: z.string().describe('The type of test case (e.g., "Positive", "Negative", "Boundary").'),
    title: z.string().describe('A brief, descriptive title for the test case.'),
    steps: z.string().describe('The step-by-step procedure to execute the test.'),
    expectedResult: z.string().describe('The expected outcome after executing the steps.'),
});

export type TestCase = z.infer<typeof TestCaseSchema>;

const GenerateTestCasesFromRequirementOutputSchema = z.object({
  testCases: z.array(TestCaseSchema).describe('An array of generated test case objects.'),
});
export type GenerateTestCasesFromRequirementOutput = z.infer<typeof GenerateTestCasesFromRequirementOutputSchema>;

export async function generateTestCasesFromRequirement(
  input: GenerateTestCasesFromRequirementInput
): Promise<GenerateTestCasesFromRequirementOutput> {
  return generateTestCasesFromRequirementFlow(input);
}

const generateTestCasesFromRequirementPrompt = ai.definePrompt({
  name: 'generateTestCasesFromRequirementPrompt',
  input: {schema: GenerateTestCasesFromRequirementInputSchema},
  output: {schema: GenerateTestCasesFromRequirementOutputSchema},
  prompt: `You are a Senior QA Validation Engineer for medical software. Your task is to generate test cases for a given requirement.

**Requirement:** {{{requirementText}}}
**Standard:** {{{complianceStandard}}}

Respond ONLY with a single, raw JSON object. Do not add any text before or after the JSON. The JSON object must have a single key "testCases", which is an array of objects. Each object in the array must have these keys: "id", "type", "title", "steps", and "expectedResult".`,
});

const generateTestCasesFromRequirementFlow = ai.defineFlow(
  {
    name: 'generateTestCasesFromRequirementFlow',
    inputSchema: GenerateTestCasesFromRequirementInputSchema,
    outputSchema: GenerateTestCasesFromRequirementOutputSchema,
  },
  async input => {
    const {output} = await generateTestCasesFromRequirementPrompt(input);
    return output!;
  }
);
