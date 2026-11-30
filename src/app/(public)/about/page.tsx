import type { Metadata } from "next";
import Link from "next/link";

import { FadeIn, Reveal } from "@/components/site/motion";
import { formatPublicPrice } from "@/lib/booking";
import { getPublicShowcase } from "@/server/queries/showcase";
import { getAppSettings } from "@/server/settings";

export const instant = false;

export const metadata: Metadata = {
  title: "About",
};

export default async function AboutPage() {
  const [showcase, settings] = await Promise.all([
    getPublicShowcase(),
    getAppSettings(),
  ]);
  const name = showcase?.residence.name ?? "Victorious Residence";
  const minDeposit = formatPublicPrice(settings.minDepositGhs);

  return (
    <main className="mx-auto w-full max-w-3xl space-y-10 px-4 py-12 sm:px-6">
      <FadeIn className="space-y-3">
        <p className="text-sm tracking-[0.18em] text-brass uppercase">About</p>
        <h1 className="font-display text-5xl">{name}</h1>
        <p className="text-lg leading-8 text-ink/80">
          {showcase?.residence.description ??
            "A student hostel in Obuasi made for university life — a place that feels like home."}
        </p>
      </FadeIn>
      <Reveal as="section" className="space-y-3" delay={0.05}>
        <h2 className="font-display text-3xl">Who it’s for</h2>
        <p className="leading-7 text-ink/80">
          University students who want somewhere calm and comfortable, with
          quiet study spaces, and dependable Wi-Fi throughout the entire
          building, to live while they study.
        </p>
      </Reveal>
      <Reveal as="section" className="space-y-3" delay={0.08}>
        <h2 className="font-display text-3xl">Paying for your stay</h2>
        <p className="leading-7 text-ink/80">
          Choose a bed online, then pay a non-refundable deposit of at least{" "}
          {minDeposit} by MoMo or bank transfer and upload your receipt. That
          deposit is what reserves your bed. A manager confirms the payment; any
          remaining balance is settled afterward.
        </p>
      </Reveal>
      <Reveal delay={0.1}>
        <Link
          href="/rooms"
          className="inline-block rounded-md bg-forest px-5 py-2.5 text-sm font-medium text-cream"
        >
          Browse rooms
        </Link>
      </Reveal>
    </main>
  );
}
