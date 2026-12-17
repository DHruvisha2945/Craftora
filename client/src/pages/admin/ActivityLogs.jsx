import { useEffect, useState } from "react";
import { ClipboardList } from "lucide-react";

import { getAdminAuditLogs } from "@/services/userService";
import { formatDate } from "@/utils/formatDate";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getAdminAuditLogs(page, 20)
      .then((res) => {
        if (active) {
          setLogs(res?.logs || []);
          setTotalPages(res?.totalPages || 1);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page]);

  return (
    <div className="space-y-6">
      <div>
        <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
          Audit Trail
        </span>
        <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
          Admin Activity Logs
        </h1>
        <p className="mt-1 text-sm text-[#1E3557]/75">
          Chronological record of artisan approvals, catalog moderation, and order updates.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : logs.length === 0 ? (
        <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3] p-12 text-center">
          <ClipboardList className="mx-auto h-10 w-10 text-[#1E3557]/40" />
          <h2 className="mt-4 font-cormorant text-2xl text-[#1E3557]">
            No activity recorded yet
          </h2>
          <p className="mt-1 text-sm text-[#1E3557]/75">
            Administrative actions will be logged automatically here.
          </p>
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>Summary</TableHead>
                <TableHead>Admin</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log._id}>
                  <TableCell>
                    <Badge variant="indigo">{log.action}</Badge>
                  </TableCell>
                  <TableCell>{log.summary}</TableCell>
                  <TableCell className="text-xs">
                    {log.admin?.name || log.admin?.email || "Admin"}
                  </TableCell>
                  <TableCell className="text-xs text-[#1E3557]/75">
                    {formatDate(log.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}

export default ActivityLogs;
