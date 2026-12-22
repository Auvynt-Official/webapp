import React, { Suspense } from "react";
import { ECinemaRoomClient } from "@/components/auvynt/ecinema-room-client";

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
