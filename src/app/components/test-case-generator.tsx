"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Download, Loader2 } from 'lucide-react';

import {
  generateTestCasesFromRequirement,
  GenerateTestCasesFromRequirementInput,
  TestCase,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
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
  const [generatedTestCases, setGeneratedTestCases] = useState<TestCase[]>([]);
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
    setGeneratedTestCases([]);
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

  function downloadCSV() {
    if (generatedTestCases.length === 0) return;

    const headers = ['id', 'type', 'title', 'steps', 'expectedResult'];
    const csvRows = [headers.join(',')];

    for (const tc of generatedTestCases) {
      const values = headers.map(header => {
        const key = header as keyof TestCase;
        const escaped = ('' + tc[key]).replace(/"/g, '""');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    }

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'regulon-test-cases.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
      <div className="lg:col-span-2">
        <Card className="bg-gray-800 border-gray-700 shadow-lg">
          <CardHeader>
            <CardTitle className="text-gray-200">Create Your Tests</CardTitle>
            <CardDescription className="text-gray-400">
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
                      <FormLabel className="text-gray-300">Software Requirement</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., The system shall allow users to log in using their email and password."
                          className="min-h-[150px] text-base bg-gray-900 border-gray-600 text-gray-200 placeholder:text-gray-500 focus:ring-indigo-500"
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
                      <FormLabel className="text-gray-300">Compliance Standard</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="bg-gray-900 border-gray-600 text-gray-200 focus:ring-indigo-500">
                            <SelectValue placeholder="Select a standard" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-gray-800 border-gray-700 text-gray-200">
                          {complianceStandards.map((standard) => (
                            <SelectItem key={standard} value={standard} className="focus:bg-gray-700">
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
                  className="w-full bg-indigo-600 text-white hover:bg-indigo-700"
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
      </div>

      <div className="lg:col-span-3">
        <Card className="bg-gray-800 border-gray-700 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-gray-200">Generated Test Cases</CardTitle>
                <div className="flex items-center gap-2">
                    <Button 
                        id="download-btn"
                        variant="outline"
                        size="sm"
                        onClick={downloadCSV}
                        disabled={generatedTestCases.length === 0}
                        className="border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white disabled:opacity-50"
                    >
                        <Download className="mr-2 h-4 w-4" />
                        Download as CSV
                    </Button>
                    <Button 
                        id="jira-btn"
                        size="sm"
                        disabled 
                        className="bg-indigo-600 text-white opacity-50 cursor-not-allowed"
                        title="Jira integration coming soon"
                    >
                        Push to Jira
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {isLoading && <OutputSkeleton />}
      
                {error && (
                    <Alert variant="destructive">
                        <Terminal className="h-4 w-4" />
                        <AlertTitle>Generation Failed</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                {!isLoading && !error && (
                    <div className="border border-gray-700 rounded-lg overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="border-gray-700 hover:bg-gray-800">
                                    <TableHead className="w-[100px] text-gray-400">ID</TableHead>
                                    <TableHead className="text-gray-400">Type</TableHead>
                                    <TableHead className="text-gray-400">Title</TableHead>
                                    <TableHead className="text-gray-400">Steps</TableHead>
                                    <TableHead className="text-gray-400">Expected Result</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {generatedTestCases.length > 0 ? (
                                    generatedTestCases.map((tc) => (
                                        <TableRow key={tc.id} className="border-gray-700 hover:bg-gray-700/50">
                                            <TableCell className="font-medium text-gray-300">{tc.id}</TableCell>
                                            <TableCell className="text-gray-300">{tc.type}</TableCell>
                                            <TableCell className="text-gray-300">{tc.title}</TableCell>
                                            <TableCell className="text-gray-300 whitespace-pre-wrap">{tc.steps}</TableCell>
                                            <TableCell className="text-gray-300 whitespace-pre-wrap">{tc.expectedResult}</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow className="hover:bg-gray-800">
                                        <TableCell colSpan={5} className="h-24 text-center text-gray-500">
                                            Your results will appear here...
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
