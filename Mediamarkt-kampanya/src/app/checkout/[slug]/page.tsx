import Footer from "@/components/Footer";
import Top from "@/components/TopDown";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CheckoutExperience } from "@/components/checkout/CheckoutExperience";
import { toSessionView } from "@/core/workflow/session-view";
import { StoreHeader } from "@/components/layout/StoreHeader";

export const dynamic = "force-dynamic";

export default async function CheckoutSessionPage({
  params
}: {
  params: { slug: string };
}) {
  const session = await prisma.checkoutSession.findUnique({
    where: { slug: params.slug }
  });

  if (!session) {
    notFound();
  }

  return (
    <main>
      <StoreHeader />
      <Top />
      <CheckoutExperience initialSession={toSessionView(session)} />
      <Footer />
    </main>
  );
}
