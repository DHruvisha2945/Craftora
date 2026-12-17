import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Button } from "@/components/ui/button";

function ForgotPassword() {
  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] py-20">
        <div className="mx-auto max-w-lg px-6">
          <div className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/75 p-8 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#1E3557] text-[#C59B27]">
              <ShieldAlert className="h-6 w-6" />
            </div>

            <span className="mt-5 block font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B85A3A]">
              Account Security
            </span>
            <h1 className="mt-2 font-cormorant text-4xl font-semibold text-[#1E3557]">
              Password Recovery
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#1E3557]/80">
              Self-service email password reset links require an outbound SMTP
              mailer service configured by the administrator. If you are locked
              out of your account, please contact our support team using the
              contact page so we can verify your identity securely.
            </p>
            <p className="mt-3 text-xs text-[#1E3557]/70">
              Already signed in? You can update your password anytime from{" "}
              <Link to="/profile" className="font-semibold text-[#B85A3A] hover:underline">
                Account Settings
              </Link>
              .
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link to="/contact">Contact Support</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/login">
                  <ArrowLeft className="h-4 w-4" /> Back to Sign In
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}

export default ForgotPassword;
