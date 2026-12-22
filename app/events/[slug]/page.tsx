import React, { Suspense } from "react";
import { EventDetailClient } from "@/components/auvynt/event-detail-client";

async function EventDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <EventDetailClient slug={slug} />;
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="auvynt-container py-16 text-sm text-muted-foreground">
          Loading event details...
        </div>
      }
    >
      <EventDetailLoader params={params} />
    </Suspense>
  );
}
