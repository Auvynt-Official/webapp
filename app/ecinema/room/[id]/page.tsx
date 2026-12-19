import React, { Suspense } from "react";
import { INITIAL_WATCH_ROOMS } from "@/lib/auvynt-data";
import { ECinemaRoomClient } from "@/components/auvynt/ecinema-room-client";

export function generateStaticParams() {
  return INITIAL_WATCH_ROOMS.map((room) => ({ id: room.id }));
}

async function RoomLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ECinemaRoomClient roomId={id} />;
}

export default function ECinemaRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-dvh w-full bg-[#0a0b0a]" />}>
      <RoomLoader params={params} />
    </Suspense>
  );
}
