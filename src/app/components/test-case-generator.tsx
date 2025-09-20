"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';

import {
  generateTestCasesFromRequirement,
  GenerateTestCasesFromRequirementInput,
} from '@/ai/flows/generate-test-cases-from-requirement';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import MarkdownDisplay from './markdown-display';
import { OutputSkeleton } from './output-skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';

const formSchema = z.object({
  requirementText: z
    .string()
    .min(20, 'Requirement must be at least 20 characters long.')
    .max(5000, 'Requirement must be 5000 characters or less.'),
  complianceStandard: z.enum(['FDA (General)', 'IEC 62304', 'ISO 13485']),
});

const complianceStandards: [string, ...string[]] = [
  'FDA (General)',
  'IEC 62304',
  'ISO 13485',
];

export default function TestCaseGenerator() {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedTestCases, setGeneratedTestCases] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      requirementText: '',
      complianceStandard: 'FDA (General)',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setGeneratedTestCases('');
    setError(null);

    try {
      const input: GenerateTestCasesFromRequirementInput = {
        requirementText: values.requirementText,
        complianceStandard: values.complianceStandard,
      };
      const result = await generateTestCasesFromRequirement(input);
      setGeneratedTestCases(result.testCases);
    } catch (e: any) {
      console.error(e);
      setError('An unexpected error occurred. Please try again.');
      toast({
        variant: 'destructive',
        title: 'Error Generating Test Cases',
        description: e.message || 'An unknown error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl font-headline">
          Regulon: AI-Powered Test Case Generator
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Instantly generate compliant, traceable test cases for your healthcare
          software requirements.
        </p>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Create Your Tests</CardTitle>
          <CardDescription>
            Enter a single software requirement, select a compliance standard,
            and let our AI do the heavy lifting.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="requirementText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Software Requirement</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., The system shall allow users to log in using their email and password."
                        className="min-h-[150px] text-base"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="complianceStandard"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Compliance Standard</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a standard" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {complianceStandards.map((standard) => (
                          <SelectItem key={standard} value={standard}>
                            {standard}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-accent text-accent-foreground hover:bg-accent/90 w-full sm:w-auto"
                size="lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate Test Cases'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isLoading && <OutputSkeleton />}
      
      {error && (
         <Alert variant="destructive">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Generation Failed</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {generatedTestCases && <MarkdownDisplay content={generatedTestCases} />}
    </div>
  );
}
