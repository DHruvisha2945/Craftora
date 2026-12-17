import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, X, UserCheck } from "lucide-react";

import {
  getPendingArtisans,
  updateArtisanStatus,
} from "@/services/userService";
import { formatDate } from "@/utils/formatDate";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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

function ArtisanApprovals() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    getPendingArtisans()
      .then((res) => setArtisans(res?.artisans || []))
      .catch(() => toast.error("Unable to load pending applications."))
      .finally(() => setLoading(false));
  }, []);

  const handleDecision = async (id, status) => {
    try {
      setUpdatingId(id);
      await updateArtisanStatus(id, status);
      setArtisans((prev) => prev.filter((a) => a._id !== id));
      toast.success(`Artisan application ${status}.`);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Unable to update application."
      );
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
          Admin Review
        </span>
        <h1 className="mt-1 font-cormorant text-4xl font-semibold text-[#1E3557]">
          Pending Artisan Requests ({artisans.length})
        </h1>
        <p className="mt-1 text-sm text-[#1E3557]/75">
          Approve or reject independent creators applying to join Craftora.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <Skeleton key={n} className="h-32 w-full" />
          ))}
        </div>
      ) : artisans.length === 0 ? (
        <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3] p-12 text-center">
          <UserCheck className="mx-auto h-10 w-10 text-[#C59B27]" />
          <h2 className="mt-4 font-cormorant text-3xl text-[#1E3557]">
            All Caught Up
          </h2>
          <p className="mt-1 text-sm text-[#1E3557]/75">
            There are no pending artisan requests awaiting review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {artisans.map((artisan) => (
            <article
              key={artisan._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/75 p-6"
            >
              <div className="space-y-1">
                <Badge variant="brass">Pending Review</Badge>
                <h2 className="pt-1 font-cormorant text-2xl font-semibold text-[#1E3557]">
                  {artisan.name}
                </h2>
                <p className="text-sm text-[#1E3557]/80">{artisan.email}</p>
                <p className="text-xs text-[#1E3557]/65">
                  Applied on {formatDate(artisan.createdAt)}
                </p>
              </div>

              <div className="flex gap-3">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button disabled={updatingId === artisan._id}>
                      <Check className="h-4 w-4" /> Approve
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Approve {artisan.name}?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This grants {artisan.name} full access to their artisan
                        studio dashboard, product publishing, and order
                        fulfillment.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDecision(artisan._id, "approved")}
                      >
                        Approve Artisan
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="destructive"
                      disabled={updatingId === artisan._id}
                    >
                      <X className="h-4 w-4" /> Reject
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Reject {artisan.name}?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        The applicant will be notified that their artisan
                        application was rejected.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDecision(artisan._id, "rejected")}
                      >
                        Reject Application
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default ArtisanApprovals;
