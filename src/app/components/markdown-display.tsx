"use client";

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

export default function MarkdownDisplay({ content }: { content: string }) {
  const [hasCopied, setHasCopied] = useState(false);
  const { toast } = useToast();

  const copyToClipboard = () => {
    navigator.clipboard.writeText(content).then(
      () => {
        setHasCopied(true);
        toast({ title: 'Copied to clipboard!' });
        setTimeout(() => setHasCopied(false), 2000);
      },
      (err) => {
        toast({
          variant: 'destructive',
          title: 'Failed to copy',
          description: 'Could not copy text to clipboard.',
        });
        console.error('Failed to copy text: ', err);
      }
    );
  };

  return (
    <Card className="shadow-lg animate-in fade-in-50">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Generated Test Cases</CardTitle>
        <Button variant="ghost" size="icon" onClick={copyToClipboard}>
          {hasCopied ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          <span className="sr-only">Copy content</span>
        </Button>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[60vh] w-full rounded-md border bg-muted/30 p-4">
          <pre className="text-sm whitespace-pre-wrap break-words font-sans">
            {content}
          </pre>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
