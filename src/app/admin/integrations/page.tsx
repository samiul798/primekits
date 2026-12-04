import Link from "next/link";
import { getSettings } from "@/lib/settings";

type Channel = {
  name: string;
  kind: "Messaging" | "Sales";
  color: string;
  description: string;
  status: "Ready to configure" | "Configured by environment" | "Manual link";
  steps: string[];
};

const channels: Channel[] = [
  {
    name: "Facebook Messenger",
    kind: "Messaging",
    color: "bg-blue-600",
    description: "Connect a Meta app and Page to receive Messenger conversations in a future unified inbox.",
    status: "Ready to configure",
    steps: ["Create a Meta business app", "Add Messenger permissions", "Set the production webhook URL"],
  },
  {
    name: "WhatsApp Business",
    kind: "Messaging",
    color: "bg-emerald-500",
    description: "Automated order-confirmation templates and reply webhooks are already supported.",
    status: process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_TEMPLATE_NAME ? "Configured by environment" : "Ready to configure",
    steps: ["Verify a WhatsApp Business number", "Create the order-confirmation template", "Set the four WHATSAPP_* environment variables"],
  },
  {
    name: "Instagram",
    kind: "Messaging",
    color: "bg-gradient-to-r from-fuchsia-600 via-rose-500 to-amber-400",
    description: "Prepare an Instagram professional-account connection via Meta before enabling inbox sync.",
    status: "Ready to configure",
    steps: ["Convert to a professional account", "Link it to a Facebook Page", "Authorize it through the Meta app"],
  },
  {
    name: "Daraz BD",
    kind: "Sales",
    color: "bg-orange-500",
    description: "Keep Daraz credentials server-side before importing orders or inventory.",
    status: "Ready to configure",
    steps: ["Obtain Daraz Seller Center API access", "Store credentials in Vercel", "Add an approved order adapter"],
  },
  {
    name: "WooCommerce",
    kind: "Sales",
    color: "bg-violet-600",
    description: "Prepare REST API credentials to synchronize WooCommerce products and orders.",
    status: "Ready to configure",
    steps: ["Create read/write REST API keys", "Store the store URL and keys", "Choose sync direction and frequency"],
  },
];

export default async function IntegrationsPage() {
  const settings = await getSettings();
  const messaging = channels.filter((channel) => channel.kind === "Messaging");
  const sales = channels.filter((channel) => channel.kind === "Sales");
  return <div className="space-y-7">
    <section className="border-b border-slate-200 pb-5">
      <p className="text-[11px] font-bold tracking-[.16em] text-sky-700">CONNECTIONS</p>
      <h1 className="mt-1 text-2xl font-black tracking-tight">Integrations</h1>
      <p className="mt-2 max-w-3xl text-sm text-slate-600">Set up channels safely without exposing credentials in the browser. A channel only becomes live after its provider credentials are configured on the server.</p>
    </section>
    <section className="grid gap-3 sm:grid-cols-3">
      <ProfileLink label="Facebook page" value={settings.facebook} />
      <ProfileLink label="WhatsApp" value={settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "").replace(/^0/, "880")}` : ""} />
      <ProfileLink label="Instagram" value={settings.instagram} />
    </section>
    <ChannelGroup title="Connect your chat channels" description="Messaging setup and automation status." items={messaging} />
    <ChannelGroup title="Sales channels" description="Marketplace and storefront synchronization readiness." items={sales} />
    <section className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-950">
      <b>WhatsApp webhook URL:</b> <code className="break-all rounded bg-white px-1 py-0.5">/api/webhooks/whatsapp</code>
      <span className="ml-2 text-sky-800">Configure the public production URL in Meta. See the</span>{" "}
      <Link href="/admin/developer-api" className="font-bold underline underline-offset-4">Developer API guide</Link>.
    </section>
  </div>;
}

function ProfileLink({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-[10px] font-bold tracking-wide text-slate-500">{label.toUpperCase()}</p>{value ? <a href={value} target="_blank" rel="noreferrer" className="mt-2 block truncate text-sm font-bold text-sky-800 underline underline-offset-4">Open connected profile</a> : <Link href="/admin/settings" className="mt-2 block text-sm font-bold text-amber-800 underline underline-offset-4">Add profile in Settings</Link>}</div>;
}

function ChannelGroup({ title, description, items }: { title: string; description: string; items: Channel[] }) {
  return <section><h2 className="text-lg font-black">{title}</h2><p className="mt-1 text-sm text-slate-500">{description}</p><div className="mt-3 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">{items.map((channel) => <article key={channel.name} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><div className={`h-1.5 ${channel.color}`} /><div className="p-4"><div className="flex items-start justify-between gap-3"><h3 className="font-black">{channel.name}</h3><span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${channel.status === "Configured by environment" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{channel.status}</span></div><p className="mt-3 min-h-10 text-sm text-slate-600">{channel.description}</p><ol className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">{channel.steps.map((step, index) => <li key={step}><b className="mr-1 text-slate-950">{index + 1}.</b>{step}</li>)}</ol></div></article>)}</div></section>;
}
