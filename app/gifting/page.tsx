"use client";

import React, { useId, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Gift, Mail, Send, Sparkles } from "lucide-react";
import { cn } from "cn";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { PageTransition } from "@/components/auvynt/page-transition";
import { DigitalGift, GiftOccasion } from "@/lib/auvynt-data";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const OCCASIONS: ("All" | GiftOccasion)[] = [
  "All",
  "Birthdays",
  "Holidays",
  "Achievements",
  "Celebrations",
  "Appreciation",
];

export default function GiftingPage() {
  const { gifts, transactions, sendGift, claimGift } = useAuvynt();
  const [occasion, setOccasion] = useState<"All" | GiftOccasion>("All");
  const [selectedGift, setSelectedGift] = useState<DigitalGift | null>(null);
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [message, setMessage] = useState("");
  const [step, setStep] = useState<"compose" | "preview" | "done">("compose");
  const [error, setError] = useState("");

  const recipientNameId = useId();
  const recipientEmailId = useId();
  const messageId = useId();

  const visibleGifts = gifts.filter(
    (g) => occasion === "All" || g.occasion === occasion
  );
  const receivedGifts = transactions.filter((t) => t.direction === "received");
  const sentGifts = transactions.filter((t) => t.direction === "sent");

  const openSendDialog = (gift: DigitalGift) => {
    setSelectedGift(gift);
    setRecipientName("");
    setRecipientEmail("");
    setMessage("");
    setError("");
    setStep("compose");
  };

  const handlePreview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim() || !recipientEmail.includes("@")) {
      setError("Enter recipient name and a valid email address.");
      return;
    }
    setError("");
    setStep("preview");
  };

  const handleConfirmSend = () => {
    if (!selectedGift) return;
    sendGift({
      giftId: selectedGift.id,
      recipientName: recipientName.trim(),
      recipientEmail: recipientEmail.trim(),
      message:
        message.trim() ||
        `Thought of you — enjoy this ${selectedGift.title} on Auvynt.`,
    });
    setStep("done");
  };

  return (
    <PageTransition className="auvynt-container py-12 lg:py-16">
      <div className="border-b border-border pb-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium">
          <span className="auvynt-status-dot size-1.5 rounded-full bg-[#63dc38]" aria-hidden="true" />
          Digital Gifting
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          Thoughtful Digital Gifts
        </h1>
        <p className="mt-2 max-w-[56ch] text-sm text-muted-foreground sm:text-base">
          Browse our curated catalogue by occasion, personalize your note,
          preview exact delivery details, and claim incoming gifts cleanly.
        </p>
      </div>

      <Tabs defaultValue="catalogue" className="mt-8">
        <TabsList className="h-10 rounded-full border border-border bg-[var(--auvynt-surface)] p-1">
          <TabsTrigger value="catalogue" className="rounded-full px-4 text-xs">
            Gift Catalogue ({gifts.length})
          </TabsTrigger>
          <TabsTrigger value="received" className="rounded-full px-4 text-xs">
            Received ({receivedGifts.length})
          </TabsTrigger>
          <TabsTrigger value="sent" className="rounded-full px-4 text-xs">
            Sent ({sentGifts.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="catalogue" className="mt-6 space-y-6">
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={occasion === item}
                onClick={() => setOccasion(item)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs font-medium transition-colors",
                  occasion === item
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background hover:bg-muted"
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleGifts.map((gift, idx) => (
              <motion.article
                key={gift.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.25,
                  delay: idx * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -2 }}
                className="flex flex-col justify-between rounded-2xl border border-border bg-background p-6 transition-colors hover:border-foreground/30"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-[var(--auvynt-surface)] px-3 py-1 text-[11px] font-medium">
                      <Sparkles className="size-3 text-[var(--auvynt-green-ink)]" aria-hidden="true" />
                      {gift.occasion}
                    </span>
                    <span className="text-xl font-bold tracking-tight">
                      ${gift.priceUsd}
                    </span>
                  </div>

                  <div className="mt-5 flex size-11 items-center justify-center rounded-xl border border-border bg-[var(--auvynt-surface)]">
                    <Gift className="size-5 text-foreground" aria-hidden="true" />
                  </div>

                  <h2 className="mt-4 text-lg font-semibold tracking-tight">
                    {gift.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {gift.description}
                  </p>
                </div>

                <div className="mt-6 space-y-4 border-t border-border pt-4">
                  <p className="text-xs text-muted-foreground">
                    {gift.perkSummary}
                  </p>
                  <Button
                    type="button"
                    onClick={() => openSendDialog(gift)}
                    className="h-10 w-full rounded-full bg-foreground text-sm font-medium text-background shadow-none hover:bg-foreground/90"
                  >
                    Personalize &amp; Send
                  </Button>
                </div>
              </motion.article>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="received" className="mt-6 space-y-3">
          {receivedGifts.map((tx) => (
            <div
              key={tx.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-6 sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full border border-border px-2.5 py-0.5 font-medium">
                    {tx.occasion}
                  </span>
                  <span className="text-muted-foreground">
                    From {tx.senderName} • {tx.createdAt}
                  </span>
                </div>
                <h2 className="text-lg font-semibold">
                  {tx.giftTitle} (${tx.amountUsd})
                </h2>
                <p className="text-sm text-muted-foreground">
                  &ldquo;{tx.message}&rdquo;
                </p>
              </div>
              {tx.status === "Claimed" ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--auvynt-green-ink)]/40 bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  Claimed
                </span>
              ) : (
                <Button
                  type="button"
                  onClick={() => claimGift(tx.id)}
                  className="h-10 rounded-full bg-[#63dc38] px-6 text-sm font-semibold text-[#0a0b0a] shadow-none hover:bg-[#57ce2d]"
                >
                  Open &amp; Claim Gift
                </Button>
              )}
            </div>
          ))}
        </TabsContent>

        <TabsContent value="sent" className="mt-6 space-y-3">
          {sentGifts.map((tx) => (
            <div
              key={tx.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-6 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">
                  To {tx.recipientName} ({tx.recipientEmail}) • {tx.createdAt}
                </span>
                <h2 className="text-lg font-semibold">
                  {tx.giftTitle} — ${tx.amountUsd}
                </h2>
                <p className="text-sm text-muted-foreground">
                  &ldquo;{tx.message}&rdquo;
                </p>
              </div>
              <span className="self-start rounded-full border border-border bg-[var(--auvynt-surface)] px-3.5 py-1 text-xs font-medium sm:self-auto">
                {tx.status}
              </span>
            </div>
          ))}
        </TabsContent>
      </Tabs>

      {/* Personalize & Preview Dialog */}
      <Dialog
        open={Boolean(selectedGift)}
        onOpenChange={(open) => {
          if (!open) setSelectedGift(null);
        }}
      >
        <DialogContent className="rounded-2xl border border-border bg-background p-6 shadow-none sm:max-w-md">
          {selectedGift && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {step === "compose" && `Personalize ${selectedGift.title}`}
                  {step === "preview" && "Review Gift & Delivery"}
                  {step === "done" && "Gift Delivered"}
                </DialogTitle>
                <DialogDescription>
                  {step === "compose" &&
                    "Identify your recipient and add a personalized note."}
                  {step === "preview" &&
                    "Confirm recipient details and transparent pricing."}
                  {step === "done" &&
                    "Your recipient has been notified and can claim their gift immediately."}
                </DialogDescription>
              </DialogHeader>

              {step === "compose" && (
                <form
                  onSubmit={handlePreview}
                  className="space-y-4 pt-2"
                  noValidate
                >
                  <div className="space-y-1.5">
                    <Label htmlFor={recipientNameId}>Recipient name</Label>
                    <Input
                      id={recipientNameId}
                      required
                      placeholder="Sora Takahashi"
                      value={recipientName}
                      onChange={(e) => {
                        setRecipientName(e.target.value);
                        if (error) setError("");
                      }}
                      className="h-11 rounded-xl shadow-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={recipientEmailId}>Recipient email</Label>
                    <Input
                      id={recipientEmailId}
                      type="email"
                      inputMode="email"
                      required
                      placeholder="sora@studio.jp"
                      value={recipientEmail}
                      onChange={(e) => {
                        setRecipientEmail(e.target.value);
                        if (error) setError("");
                      }}
                      className="h-11 rounded-xl shadow-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={messageId}>Personal note</Label>
                    <Textarea
                      id={messageId}
                      rows={3}
                      placeholder="Write a personal note for the occasion..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="rounded-xl shadow-none"
                    />
                  </div>
                  {error && (
                    <p role="alert" className="text-sm text-destructive">
                      {error}
                    </p>
                  )}
                  <Button
                    type="submit"
                    className="h-11 w-full rounded-full bg-foreground text-background shadow-none"
                  >
                    Preview Gift Details
                  </Button>
                </form>
              )}

              {step === "preview" && (
                <div className="space-y-4 pt-2">
                  <div className="rounded-2xl border border-border bg-[var(--auvynt-surface)] p-5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{selectedGift.occasion}</span>
                      <span>Instant Digital Delivery</span>
                    </div>
                    <p className="mt-2 text-lg font-semibold">
                      {selectedGift.title}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Mail className="size-3.5" aria-hidden="true" />
                      To {recipientName} ({recipientEmail})
                    </p>
                    <p className="mt-3 rounded-xl border border-border bg-background p-3 text-sm">
                      &ldquo;
                      {message.trim() ||
                        `Thought of you — enjoy this ${selectedGift.title} on Auvynt.`}
                      &rdquo;
                    </p>
                  </div>

                  <div className="space-y-1.5 rounded-xl border border-border p-4 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Gift value</span>
                      <span className="font-medium">
                        ${selectedGift.priceUsd}.00
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Platform service fee
                      </span>
                      <span className="font-medium">
                        ${selectedGift.serviceFeeUsd}.00
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-2 text-sm font-semibold">
                      <span>Total</span>
                      <span>
                        ${selectedGift.priceUsd + selectedGift.serviceFeeUsd}.00
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep("compose")}
                      className="h-11 flex-1 rounded-full shadow-none"
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      onClick={handleConfirmSend}
                      className="h-11 flex-1 rounded-full bg-[#63dc38] font-semibold text-[#0a0b0a] shadow-none hover:bg-[#57ce2d]"
                    >
                      <Send className="size-4" aria-hidden="true" />
                      Confirm &amp; Send
                    </Button>
                  </div>
                </div>
              )}

              {step === "done" && (
                <div className="space-y-4 pt-2">
                  <div className="rounded-xl border border-[var(--auvynt-green-ink)]/50 bg-accent p-4 text-sm text-accent-foreground">
                    <p className="font-semibold">
                      {selectedGift.title} sent to {recipientName}!
                    </p>
                    <p className="mt-1 text-xs">
                      You can track delivery and claim status in the Sent tab.
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={() => setSelectedGift(null)}
                    className="h-11 w-full rounded-full bg-foreground text-background shadow-none"
                  >
                    Done
                  </Button>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </PageTransition>
  );
}
