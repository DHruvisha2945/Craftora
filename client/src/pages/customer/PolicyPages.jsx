import { Link } from "react-router-dom";
import { PageTransition } from "@/components/common/MotionPrimitives";
import { Button } from "@/components/ui/button";

function PolicyLayout({ eyebrow, title, updated, sections }) {
  return (
    <PageTransition>
      <main className="bg-[#F7F1E5] py-16">
        <article className="mx-auto w-[min(860px,92%)] rounded-md border border-[#1E3557]/12 bg-[#EFE5D3]/55 p-8 sm:p-12">
          <span className="font-montserrat text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85A3A]">
            {eyebrow}
          </span>
          <h1 className="mt-2 font-cormorant text-4xl font-semibold text-[#1E3557] sm:text-5xl">
            {title}
          </h1>
          <p className="mt-2 text-xs text-[#1E3557]/65">
            Last updated: {updated}
          </p>

          <div className="mt-8 space-y-6">
            {sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-cormorant text-2xl font-semibold text-[#1E3557]">
                  {section.heading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#1E3557]/85">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-10 border-t border-[#1E3557]/12 pt-6">
            <Button asChild variant="outline">
              <Link to="/products">Continue Exploring Craftora</Link>
            </Button>
          </div>
        </article>
      </main>
    </PageTransition>
  );
}

export function PrivacyPolicy() {
  return (
    <PolicyLayout
      eyebrow="Legal & Trust"
      title="Privacy Policy"
      updated="December 2026"
      sections={[
        {
          heading: "1. Information We Collect",
          body: "Craftora collects only the details required to run your account and fulfill orders—such as your name, email address, saved delivery addresses, wishlist selections, and order history. Passwords are stored exclusively as salted cryptographic hashes.",
        },
        {
          heading: "2. How Your Information Is Used",
          body: "We share delivery details only with the independent artisan studios fulfilling your order items. We do not sell customer data to third parties.",
        },
        {
          heading: "3. Account Controls",
          body: "You may update your profile details, manage saved addresses, or change your password anytime from your Account page.",
        },
      ]}
    />
  );
}

export function TermsAndConditions() {
  return (
    <PolicyLayout
      eyebrow="Legal & Trust"
      title="Terms & Conditions"
      updated="December 2026"
      sections={[
        {
          heading: "1. Handmade Individuality",
          body: "Every item on Craftora is handmade by independent Indian artisans. Subtle variations in glaze, weave, hand-painting, or dimensions are natural signatures of authentic craft rather than defects.",
        },
        {
          heading: "2. Pricing & Availability",
          body: "All listed prices are in Indian Rupees (INR). Stock is verified atomically at checkout so orders are accepted only for available inventory.",
        },
        {
          heading: "3. Artisan Approval & Marketplace Integrity",
          body: "Only admin-approved artisan studios may publish storefronts and list handmade creations on Craftora.",
        },
      ]}
    />
  );
}

export function ShippingPolicy() {
  return (
    <PolicyLayout
      eyebrow="Delivery Information"
      title="Shipping Policy"
      updated="December 2026"
      sections={[
        {
          heading: "1. Dispatch & Multi-Artisan Fulfillment",
          body: "Because creations ship directly from independent artisan studios across India, orders containing items from multiple studios may arrive in separate packages while remaining tracked under one unified Craftora order.",
        },
        {
          heading: "2. Shipping Charges",
          body: "Orders of ₹1,499 or above qualify for complimentary shipping. Orders under ₹1,499 carry a flat ₹99 shipping charge.",
        },
        {
          heading: "3. Cash on Delivery (COD)",
          body: "Cash on Delivery is our primary payment option across India. Please keep your contact phone reachable for courier coordination.",
        },
      ]}
    />
  );
}

export function ReturnPolicy() {
  return (
    <PolicyLayout
      eyebrow="Customer Care"
      title="Return & Cancellation Policy"
      updated="December 2026"
      sections={[
        {
          heading: "1. Order Cancellation",
          body: "Customers may cancel pending or confirmed orders directly from the Order Details page before an artisan marks items as processing or shipped.",
        },
        {
          heading: "2. Transit Damage & Mismatches",
          body: "If a handmade piece arrives damaged or significantly differs from its listing, reach out via our Contact page within 7 days of delivery with your order number.",
        },
      ]}
    />
  );
}
