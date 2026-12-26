import type {Metadata} from "next";
import Link from "next/link";
import CampaignPlanner from "@/components/creators/CampaignPlanner";
import CreatorCompare from "@/components/creators/CreatorCompare";
export const metadata:Metadata={title:"Campaign Planning & Creator Comparison | TTFM Creators",description:"Shortlist verified creators, compare deliverables and prepare a brand campaign proposal."};
export default function CampaignWorkspace(){return <div className="min-h-screen bg-ink pt-28"><div className="container-px mx-auto max-w-7xl"><Link href="/creators" className="text-sm text-paper-dim">← Back to creator marketplace</Link></div><CampaignPlanner/><CreatorCompare/></div>;}
