import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, X } from "lucide-react";

import { getAdminArtisans, updateArtisanStatus } from "@/services/userService";
import { formatDate } from "@/utils/formatDate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

function Artisans() {
  const [artisans, setArtisans] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  const loadArtisans = async (filterVal = statusFilter) => {
    try {
      setLoading(true);
      const res = await getAdminArtisans(filterVal === "all" ? "" : filterVal);
      setArtisans(res?.artisans || []);
    } catch {
      toast.error("Unable to load artisans.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getAdminArtisans(statusFilter === "all" ? "" : statusFilter)
      .then((res) => {
        if (active) setArtisans(res?.artisans || []);
      })
      .catch(() => {
        if (active) toast.error("Unable to load artisans.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter]);

  const handleStatusChange = async (id, nextStatus) => {
    try {
      setUpdatingId(id);
      await updateArtisanStatus(id, nextStatus);
      toast.success(`Artisan marked as ${nextStatus}.`);
      await loadArtisans();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Unable to update artisan status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
            Creator Directory
          </span>
          <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
            Artisans ({artisans.length})
          </h1>
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Artisan</TableHead>
              <TableHead>Studio</TableHead>
              <TableHead>Products</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {artisans.map((art) => (
              <TableRow key={art._id}>
                <TableCell>
                  <p className="font-medium">{art.name}</p>
                  <p className="text-xs text-[#1E3557]/70">{art.email}</p>
                </TableCell>
                <TableCell>
                  {art.shopProfile?.shopName || "Not configured"}
                </TableCell>
                <TableCell>{art.productCount ?? 0}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      art.artisanStatus === "approved"
                        ? "brass"
                        : art.artisanStatus === "rejected"
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {art.artisanStatus}
                  </Badge>
                </TableCell>
                <TableCell>{formatDate(art.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-2">
                    {art.artisanStatus !== "approved" && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            size="sm"
                            disabled={updatingId === art._id}
                          >
                            <Check className="h-3.5 w-3.5" /> Approve
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Approve artisan?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Allow {art.name} to list products and manage
                              orders on Craftora.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                handleStatusChange(art._id, "approved")
                              }
                            >
                              Approve
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}

                    {art.artisanStatus !== "rejected" && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={updatingId === art._id}
                          >
                            <X className="h-3.5 w-3.5" /> Reject
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Reject artisan?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Revoke or reject artisan selling permissions for{" "}
                              {art.name}?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                handleStatusChange(art._id, "rejected")
                              }
                            >
                              Confirm Reject
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {artisans.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-[#1E3557]/65">
                  No artisans matched this filter.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

export default Artisans;
