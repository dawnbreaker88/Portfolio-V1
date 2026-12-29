"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { VisitingCard } from "@/components/visiting card";
import { Icon } from "@/components/shared/icon";
import SquigglyArrow from "@/components/ui/squiggle-arrow";
import { copy } from "@/data/copy";
import { site } from "@/data/site";
import { socials } from "@/data/socials";
import { cn } from "@/lib/utils";

export type ContactViewProps = {
  initialTopic?: string;
  hasResendConfig?: boolean;
};

const emptySubscribe = () => () => {};

export function ContactView({ initialTopic }: ContactViewProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [cardState, setCardState] = useState<string>("loading");
  const showPullHint = cardState === "loading" || cardState === "closed";
  const emailItem = socials.find((s) => s.name === "Email");
  const emailAddress = emailItem?.handle || "vankaprabhath@gmail.com";

  const matchedWord = initialTopic
    ? copy.cta.words.find(
        (w) => w.topic.toLowerCase() === initialTopic.toLowerCase()
      )
    : undefined;

  const cardLinks = socials
    .filter((s) => s.name !== "Email" && s.name !== "Resume")
    .map((s) => ({
      label: s.name,
      url: s.href,
      handle: s.handle,
    }));

  return (
    <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-20 sm:pt-24 pb-8 flex flex-col">
      <div className="w-full max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-3 mb-2">
        <Link
          href="/"
          data-cuelume-tap
          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <Icon name="lucide:arrow-left" size={14} />
          <span>Back to Home</span>
        </Link>

        {matchedWord && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-secondary/70 text-xs font-mono text-foreground select-none">
            <span className="text-muted-foreground">Topic:</span>
            <span className="font-medium capitalize">
              #{matchedWord.topic} ({matchedWord.word})
            </span>
            <Link
              href="/contact"
              title="Clear topic filter"
              data-cuelume-tap
              className="ml-0.5 text-muted-foreground hover:text-foreground text-xs leading-none transition-colors"
            >
              ✕
            </Link>
          </div>
        )}
      </div>

      <div className="relative w-full h-[600px] sm:h-[660px] flex items-center justify-center">
        {mounted && (
          <>
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none select-none absolute top-[11%] sm:top-[13%] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1 transition-all duration-300",
                showPullHint ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
              )}
            >
              <span className="font-mono text-[11px] sm:text-xs text-muted-foreground tracking-wide whitespace-nowrap">
                pull the card from wallet
              </span>
              <SquigglyArrow
                direction="up"
                variant="smooth"
                width={56}
                height={46}
                strokeWidth={3}
                className="text-foreground/65"
              />
            </div>

            <VisitingCard
              transparent
              standalone={false}
              onStateChange={setCardState}
              config={{
                name: site.name,
                line: site.identities[0]?.title || site.tagline,
                site: site.url,
                email: emailAddress,
                links: cardLinks,
              }}
              className="w-full h-full"
            />
          </>
        )}
      </div>
    </main>
  );
}
