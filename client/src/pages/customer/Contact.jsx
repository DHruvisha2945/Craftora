import { useState } from "react";
import { toast } from "sonner";
import { Mail, MapPin, Clock, Send } from "lucide-react";

import { submitContactMessage } from "@/services/userService";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await submitContactMessage(form);
      toast.success(res.message || "Message sent successfully!");
      setSubmitted(true);
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Unable to submit your message."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] py-16">
        <div className="mx-auto w-[min(1100px,92%)]">
          <header className="mx-auto mb-12 max-w-2xl text-center">
            <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85A3A]">
              Get in Touch
            </span>
            <h1 className="mt-2 font-cormorant text-5xl font-medium text-[#1E3557]">
              Contact Craftora
            </h1>
            <p className="mt-3 text-sm text-[#1E3557]/80">
              Questions about an order, artisan studio onboarding, or handmade
              care? Send us a note.
            </p>
          </header>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[360px_1fr]">
            <aside className="space-y-5 rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/75 p-6">
              <h2 className="font-cormorant text-2xl font-semibold text-[#1E3557]">
                Craftora Support Desk
              </h2>
              <div className="space-y-4 text-sm text-[#1E3557]/85">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 text-[#B85A3A]" />
                  <div>
                    <p className="font-semibold text-[#1E3557]">Email</p>
                    <p>hello@craftora.com</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 text-[#B85A3A]" />
                  <div>
                    <p className="font-semibold text-[#1E3557]">Origin</p>
                    <p>Supporting independent artisan studios across India</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 text-[#B85A3A]" />
                  <div>
                    <p className="font-semibold text-[#1E3557]">Hours</p>
                    <p>Monday – Saturday, 10:00 AM – 6:30 PM IST</p>
                  </div>
                </div>
              </div>
            </aside>

            <section className="rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/50 p-6 sm:p-8">
              {submitted ? (
                <div className="py-10 text-center">
                  <h2 className="font-cormorant text-3xl font-semibold text-[#1E3557]">
                    Message Received
                  </h2>
                  <p className="mt-2 text-sm text-[#1E3557]/80">
                    Thank you for writing to Craftora. Our team has logged your
                    inquiry and will follow up shortly.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-6"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Note
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-name">Your Name</Label>
                      <Input
                        id="contact-name"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-email">Email Address</Label>
                      <Input
                        id="contact-email"
                        type="email"
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="contact-subject">Subject</Label>
                    <Input
                      id="contact-subject"
                      value={form.subject}
                      onChange={(e) =>
                        setForm({ ...form, subject: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="contact-message">Message</Label>
                    <Textarea
                      id="contact-message"
                      rows={5}
                      value={form.message}
                      onChange={(e) =>
                        setForm({ ...form, message: e.target.value })
                      }
                      minLength={10}
                      required
                    />
                  </div>

                  <Button type="submit" size="lg" disabled={submitting}>
                    <Send className="h-4 w-4" />
                    {submitting ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              )}
            </section>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}

export default Contact;
