import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export function OutputSkeleton() {
  return (
    <div className="border border-gray-700 rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-gray-700 hover:bg-gray-800">
            <TableHead className="w-[100px]"><Skeleton className="h-4 w-12 bg-gray-700" /></TableHead>
            <TableHead><Skeleton className="h-4 w-20 bg-gray-700" /></TableHead>
            <TableHead><Skeleton className="h-4 w-32 bg-gray-700" /></TableHead>
            <TableHead><Skeleton className="h-4 w-48 bg-gray-700" /></TableHead>
            <TableHead><Skeleton className="h-4 w-48 bg-gray-700" /></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...Array(3)].map((_, i) => (
            <TableRow key={i} className="border-gray-700">
              <TableCell><Skeleton className="h-4 w-16 bg-gray-700" /></TableCell>
              <TableCell><Skeleton className="h-4 w-24 bg-gray-700" /></TableCell>
              <TableCell><Skeleton className="h-4 w-40 bg-gray-700" /></TableCell>
              <TableCell><Skeleton className="h-10 w-full bg-gray-700" /></TableCell>
              <TableCell><Skeleton className="h-10 w-full bg-gray-700" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
