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

const GenerateTestCasesFromRequirementOutputSchema = z.object({
  testCases: z.string().describe('The generated test cases in Markdown format.'),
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
  prompt: `You are a Senior QA Validation Engineer specializing in regulated medical device software (SaMD). Your task is to generate test cases for a given software requirement while adhering to a specific compliance standard.

**Compliance Standard:** {{{complianceStandard}}}
**Software Requirement:**
\`\`\`
{{{requirementText}}}
\`\`\`

Based on the requirement and standard, generate a comprehensive set of test cases. The set must include:
1.  **Positive Test Cases** (happy path).
2.  **Negative Test Cases** (error conditions, invalid inputs).
3.  **Boundary/Edge Case Tests**.

Format the entire output in clean, readable Markdown, using a clear heading for each test case type. For each test case, provide a unique ID, a descriptive title, a step-by-step procedure, and the expected result.`,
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
