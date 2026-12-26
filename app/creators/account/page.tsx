import type { Metadata } from "next";
import Link from "next/link";
import AccountDashboard from "@/components/creators/AccountDashboard";
export const metadata: Metadata = {title: "Secure Creator & Brand Account | TTFM Creators",robots:{index:false,follow:false}};
export default function AccountPage(){return <div className="min-h-screen bg-ink pb-24 pt-32"><div className="container-px mx-auto max-w-7xl"><Link href="/creators/workspace" className="text-xs text-paper-dim hover:text-ember">← Workspace</Link><span className="eyebrow mt-12 block text-ember">Private Access</span><h1 className="font-display mb-8 mt-4 text-5xl font-semibold text-paper md:text-7xl">Your TTFM account.</h1><AccountDashboard /></div></div>}