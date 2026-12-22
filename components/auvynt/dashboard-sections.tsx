"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDownLeft, ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronRight, Clapperboard, Gift, MonitorPlay, Plus, Upload, Users } from "lucide-react";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const SERVICES = ["Netflix", "Prime Video", "Disney+", "YouTube", "Hulu", "Max", "Apple TV+"];

function PageHeading({ eyebrow, title, detail, action }: { eyebrow: string; title: string; detail: string; action?: React.ReactNode }) {
  return <header className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end"><div><p className="text-xs font-medium text-muted-foreground">{eyebrow}</p><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1><p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{detail}</p></div>{action}</header>;
}

function EmptyState({ icon: Icon, title, detail, action }: { icon: typeof CalendarDays; title: string; detail: string; action?: React.ReactNode }) {
  return <div className="mt-5 rounded-2xl border border-dashed border-border bg-[var(--auvynt-surface)]/60 px-5 py-8 text-center"><Icon className="mx-auto size-5 text-muted-foreground" aria-hidden="true"/><p className="mt-3 text-sm font-medium">{title}</p><p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">{detail}</p>{action && <div className="mt-4">{action}</div>}</div>;
}

export function DashboardEvents() {
  const { user, events, registeredEventIds } = useAuvynt();
  const managed = user ? events.filter((event) => event.organizerHandle === user.handle) : [];
  const attending = events.filter((event) => registeredEventIds.includes(event.id));
  return <div className="space-y-8"><PageHeading eyebrow="Workspace / Events" title="Events" detail="Manage the events you host and keep your upcoming RSVPs in view." action={<Button render={<Link href="/events/create"/>} className="h-9 rounded-full bg-foreground text-xs text-background"><Plus className="size-3.5" aria-hidden="true"/> Create event</Button>}/>
    <section><div className="flex items-end justify-between gap-3"><div><h2 className="text-sm font-semibold">Events you manage</h2><p className="mt-1 text-xs text-muted-foreground">Your published and draft events.</p></div><span className="text-xs tabular-nums text-muted-foreground">{managed.length} total</span></div>
      {managed.length ? <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-background px-4">{managed.map((event) => <Link key={event.id} href={`/events/${event.slug}`} className="flex items-center gap-3 py-4"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--auvynt-surface)]"><CalendarDays className="size-4" aria-hidden="true"/></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{event.title}</span><span className="mt-1 block text-xs text-muted-foreground">{event.dateLabel} · {event.timeLabel} · {event.location}</span></span><span className="hidden text-right sm:block"><span className="block text-xs font-medium tabular-nums">{event.category}</span></span><ChevronRight className="size-4 text-muted-foreground" aria-hidden="true"/></Link>)}</div> : <EmptyState icon={CalendarDays} title="Your event studio is ready" detail="Create an event to manage registrations, capacity, and attendee updates." action={<Button render={<Link href="/events/create"/>} variant="outline" className="rounded-full">Create your first event <ArrowRight className="size-3.5" aria-hidden="true"/></Button>}/>}</section>
    <section><h2 className="text-sm font-semibold">Your RSVPs</h2><p className="mt-1 text-xs text-muted-foreground">Experiences you’ve registered for.</p>{attending.length ? <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-background px-4">{attending.map((event)=><Link key={event.id} href={`/events/${event.slug}`} className="flex items-center gap-3 py-4"><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{event.title}</span><span className="mt-1 block text-xs text-muted-foreground">{event.dateLabel} · {event.location}</span></span><ChevronRight className="size-4 text-muted-foreground" aria-hidden="true"/></Link>)}</div> : <EmptyState icon={CalendarDays} title="No RSVPs yet" detail="Browse upcoming experiences and save a place when something catches your eye." action={<Button render={<Link href="/events"/>} variant="outline" className="rounded-full">Explore events <ArrowRight className="size-3.5" aria-hidden="true"/></Button>}/>}</section>
  </div>;
}

export function DashboardECinema() {
  const { user, rooms, createRoom } = useAuvynt();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mode, setMode] = useState<"device"|"service">("device");
  const [title, setTitle] = useState("");
  const [mediaTitle, setMediaTitle] = useState("");
  const [file, setFile] = useState<File|null>(null);
  const [connected, setConnected] = useState<string[]>([]);
  const [service, setService] = useState("");
  const [error, setError] = useState("");
  const titleId = useId(); const fileId = useId();
  const hosted = user ? rooms.filter((room)=>room.hostHandle===user.handle) : [];
  const startLocal = () => { setMode("device"); setError(""); setOpen(true); };
  const startService = (name: string) => {
    setConnected((items) => items.includes(name) ? items : [...items, name]);
    setService(name);
    setMode("service");
    setError("");
    setServicesOpen(false);
    setOpen(true);
  };
  const create = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError("Add a title for your watch party.");
    if (mode === "service" && !mediaTitle.trim()) return setError("Enter the movie or show title you want to watch.");
    if (mode === "device" && !file) return setError("Choose a local video file first.");
    if (mode === "service" && !service) return setError("Connect and select a streaming service.");
    const room = createRoom({ title: title.trim(), contentType: "movie", sourceLabel: mode === "device" ? `Local preview · ${file?.name}` : `${service} · ${mediaTitle.trim()} (preview)`, access: "Invite Link" });
    setOpen(false); setTitle(""); setMediaTitle(""); router.push(`/ecinema/room/${room.id}`);
  };
  return <div className="space-y-8">
    <PageHeading eyebrow="Workspace / eCinema" title="eCinema" detail="Choose a source, create a watch room, and manage the rooms you host." action={<Button onClick={()=>{setMode("device");setError("");setOpen(true)}} className="h-9 rounded-full bg-foreground text-xs text-background"><Plus className="size-3.5" aria-hidden="true"/> Host a room</Button>}/>

    <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
      <article className="rounded-2xl border border-border bg-background p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--auvynt-surface)]"><Upload className="size-4" aria-hidden="true"/></span>
          <div><h2 className="text-sm font-semibold">Add a local video</h2><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Choose a video file on this device to set up a room preview.</p></div>
        </div>
        <div className="mt-5 rounded-xl border border-dashed border-border bg-[var(--auvynt-surface)]/60 p-4">
          <Label htmlFor={fileId} className="text-xs font-medium">Video file</Label>
          <Input id={fileId} type="file" accept="video/*" onChange={(event)=>{setFile(event.target.files?.[0]??null);setError("")}} className="mt-2 rounded-lg bg-background text-xs file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-2 file:text-xs file:font-medium" />
          {file ? <p className="mt-2 truncate text-xs text-muted-foreground">Selected: {file.name}</p> : <p className="mt-2 text-[11px] text-muted-foreground">Select a video from your device.</p>}
        </div>
        <Button type="button" disabled={!file} onClick={startLocal} className="mt-4 rounded-full bg-foreground text-background"><Clapperboard className="size-3.5" aria-hidden="true"/> Set up local room</Button>
        <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">Local file upload and sharing are not available in the current API. The room setup stays in this browser preview.</p>
      </article>

      <article className="rounded-2xl border border-border bg-background p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--auvynt-surface)]"><MonitorPlay className="size-4" aria-hidden="true"/></span>
            <div><h2 className="text-sm font-semibold">Streaming services</h2><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Choose a provider for a service-based room preview.</p></div>
          </div>
          <Button type="button" variant="outline" onClick={()=>setServicesOpen(true)} className="shrink-0 rounded-full"><Plus className="size-3.5" aria-hidden="true"/> Add service</Button>
        </div>
        {connected.length ? <ul className="mt-5 space-y-2">{connected.map((name)=><li key={name} className="flex items-center gap-3 rounded-xl border border-border px-3 py-2.5"><span className="flex size-8 items-center justify-center rounded-lg bg-[var(--auvynt-surface)]"><Check className="size-4 text-[var(--auvynt-green-ink)]" aria-hidden="true"/></span><span className="min-w-0 flex-1"><span className="block text-xs font-medium">{name}</span><span className="text-[10px] text-muted-foreground">Preview source</span></span><Button type="button" size="sm" variant="outline" onClick={()=>startService(name)}>Host room</Button><button type="button" aria-label={`Remove ${name}`} onClick={()=>{setConnected((items)=>items.filter((item)=>item!==name));if(service===name)setService("")}} className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground">Remove</button></li>)}</ul> : <div className="mt-5 rounded-xl border border-dashed border-border px-4 py-5 text-center"><p className="text-xs font-medium">No services added</p><p className="mt-1 text-[11px] text-muted-foreground">Add a service to make it available when setting up a room.</p><Button type="button" variant="outline" onClick={()=>setServicesOpen(true)} className="mt-3 rounded-full"><Plus className="size-3.5" aria-hidden="true"/> Add a service</Button></div>}
        <p className="mt-4 text-[10px] leading-relaxed text-muted-foreground">Provider sign-in and playback sync are not connected. Added services are saved for this page session only.</p>
      </article>
    </section>

    <section><div className="flex items-end justify-between gap-3"><div><h2 className="text-sm font-semibold">Hosted rooms</h2><p className="mt-1 text-xs text-muted-foreground">Open a room to manage its preview session.</p></div><span className="text-xs tabular-nums text-muted-foreground">{hosted.length} total</span></div>
      {hosted.length ? <div className="mt-4 space-y-2">{hosted.map((room)=><Link key={room.id} href={`/ecinema/room/${room.id}`} className="flex items-center gap-3 rounded-2xl border border-border bg-background p-4 transition-colors hover:bg-[var(--auvynt-surface)]"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#111411] text-white"><Clapperboard className="size-4" aria-hidden="true"/></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{room.title}</span><span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><Users className="size-3" aria-hidden="true"/>{room.viewerCount} in room · {room.sourceLabel}</span></span>{room.isLive&&<span className="rounded-full bg-[#63dc38]/10 px-2 py-1 text-[10px] font-medium text-[var(--auvynt-green-ink)]">Preview</span>}<ChevronRight className="size-4 text-muted-foreground" aria-hidden="true"/></Link>)}</div> : <EmptyState icon={Clapperboard} title="No hosted rooms yet" detail="Choose a local video or add a streaming service to start setting up a room." action={<Button onClick={startLocal} variant="outline" className="rounded-full">Set up your first room <ArrowRight className="size-3.5" aria-hidden="true"/></Button>}/>}</section>

    <Dialog open={servicesOpen} onOpenChange={setServicesOpen}><DialogContent className="rounded-3xl border border-border bg-background p-5 sm:max-w-lg sm:p-6"><DialogHeader><DialogTitle>Add a streaming service</DialogTitle><DialogDescription>Choose a provider to add as a room source preview.</DialogDescription></DialogHeader><div className="mt-2 grid gap-2 sm:grid-cols-2">{SERVICES.map((name)=><div key={name} className="flex items-center gap-3 rounded-xl border border-border p-3"><span className="flex size-9 items-center justify-center rounded-lg bg-[var(--auvynt-surface)]"><MonitorPlay className="size-4" aria-hidden="true"/></span><span className="min-w-0 flex-1 text-xs font-medium">{name}</span><Button type="button" size="sm" variant={connected.includes(name)?"secondary":"outline"} disabled={connected.includes(name)} onClick={()=>startService(name)}>{connected.includes(name)?"Added":"Add"}</Button></div>)}</div><p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">This does not sign in to the provider or authorize playback. It adds a local preview source.</p></DialogContent></Dialog>

    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border border-border bg-background p-5 sm:max-w-lg sm:p-6"><DialogHeader><DialogTitle>Set up a watch room</DialogTitle><DialogDescription>{mode==="device"?"Choose a local video file for this browser preview.":"Enter the movie or show you want to watch."}</DialogDescription></DialogHeader><form onSubmit={create} className="mt-2 space-y-4"><div className="space-y-1.5"><Label htmlFor={titleId}>Room name</Label><Input id={titleId} value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="Friday night screening" className="rounded-xl"/></div>{mode==="device"?<div className="rounded-xl border border-dashed border-border bg-[var(--auvynt-surface)]/60 p-4"><Label htmlFor={fileId}>Video file</Label><p className="mt-1 truncate text-xs text-muted-foreground">{file?.name??"No local file selected"}</p><Button type="button" variant="outline" onClick={()=>document.getElementById(fileId)?.click()} className="mt-3 rounded-full">Choose a file</Button></div>:<div className="space-y-3"><div className="space-y-1.5"><Label htmlFor={`${titleId}-service`}>Streaming service</Label><select id={`${titleId}-service`} value={service} onChange={(e)=>setService(e.target.value)} className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm">{connected.map((name)=><option key={name} value={name}>{name}</option>)}</select></div><div className="space-y-1.5"><Label htmlFor={`${titleId}-media`}>Movie or show title</Label><Input id={`${titleId}-media`} value={mediaTitle} onChange={(e)=>setMediaTitle(e.target.value)} placeholder="Search or enter a title" className="rounded-xl"/></div><p className="text-[10px] leading-relaxed text-muted-foreground">Provider catalog search and playback are not connected. Enter the title manually for this preview.</p><Button type="button" variant="ghost" onClick={()=>{setOpen(false);setServicesOpen(true)}} className="px-0 text-xs">Add another service</Button></div>}{error&&<p role="alert" className="text-xs text-destructive">{error}</p>}<div className="flex justify-end gap-2 border-t border-border pt-4"><Button type="button" variant="ghost" onClick={()=>setOpen(false)}>Cancel</Button><Button type="submit" className="rounded-full bg-foreground text-background">Create room preview <ArrowRight className="size-3.5" aria-hidden="true"/></Button></div><p className="text-[10px] leading-relaxed text-muted-foreground">Room and source setup are local previews; video uploads, provider sign-in, and playback streaming are unavailable.</p></form></DialogContent></Dialog>
  </div>;
}

export function DashboardGifting() {
  const { user, transactions } = useAuvynt();
  const gifts = user ? transactions.filter((gift)=>gift.senderName===user.name || gift.recipientEmail.toLowerCase()===user.email.toLowerCase()) : [];
  return <div className="space-y-7"><PageHeading eyebrow="Workspace / Gifting" title="Gifting" detail="Review gift transfers returned by the API." action={<Button render={<Link href="/gifting"/>} variant="outline" className="h-9 rounded-full border-border text-xs">Browse gifts <ArrowRight className="size-3.5" aria-hidden="true"/></Button>}/><section><h2 className="text-sm font-semibold">Recent activity</h2>{gifts.length?<div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-background px-4">{gifts.map((gift)=>{const sent=gift.senderName===user?.name;return <div key={gift.id} className="flex items-center gap-3 py-4"><span className="flex size-9 items-center justify-center rounded-xl bg-[var(--auvynt-surface)]">{sent?<ArrowUpRight className="size-4" aria-hidden="true"/>:<ArrowDownLeft className="size-4 text-[var(--auvynt-green-ink)]" aria-hidden="true"/>}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{gift.giftTitle}</span><span className="mt-1 block text-xs text-muted-foreground">{sent?`To ${gift.recipientName}`:`From ${gift.senderName}`} · {gift.createdAt}</span></span><span className="text-xs font-semibold tabular-nums">{sent?"−":"+"}${gift.amountUsd.toFixed(2)}</span></div>})}</div>:<EmptyState icon={Gift} title="No gift activity" detail="No gift transfers are available in this session." action={<Button render={<Link href="/gifting"/>} variant="outline" className="rounded-full">View gifts <ArrowRight className="size-3.5" aria-hidden="true"/></Button>}/>}</section></div>;
}

export function DashboardWallets() {
  return <div className="space-y-8"><PageHeading eyebrow="Workspace / Wallets" title="Wallets" detail="Wallet balances and transfers are not available from the current API."/><section className="rounded-2xl border border-dashed border-border bg-background p-10 text-center"><p className="text-sm font-medium">No wallet data</p><p className="mt-1 text-sm text-muted-foreground">This API does not provide wallet balance or transfer endpoints.</p></section></div>;
}
