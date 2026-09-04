import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useStore } from "@/store/StoreContext";
import { mockSettings, type Settings } from "@/data/mock";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({
    meta: [
      { title: "Settings — LUVAAN Admin" },
      { name: "description", content: "Update LUVAAN company details, contact information, footer text and social links." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "LUVAAN Settings" },
      { property: "og:description", content: "Company settings for the LUVAAN demo store." },
    ],
  }),
  component: AdminSettings,
});

const fields: { key: keyof Settings; label: string; area?: boolean }[] = [
  { key: "companyName", label: "Company name" },
  { key: "brandName", label: "Brand name" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "address", label: "Address", area: true },
  { key: "footerText", label: "Footer text", area: true },
  { key: "instagram", label: "Instagram URL" },
  { key: "facebook", label: "Facebook URL" },
  { key: "linkedin", label: "LinkedIn URL" },
  { key: "businessHours", label: "Business hours" },
];

function AdminSettings() {
  const { settings, setSettings, notify } = useStore();
  const [draft, setDraft] = useState<Settings>(settings);

  return (
    <AdminLayout
      title="Settings"
      subtitle="Company details used across the public website"
      actions={
        <div className="flex gap-2">
          <button className="btn-outline px-4 py-2 text-xs" onClick={() => { setDraft(mockSettings); notify("Reset to defaults — remember to save"); }}>
            Reset
          </button>
          <button className="btn-primary px-4 py-2 text-xs" onClick={() => { setSettings(draft); notify("Settings saved"); }}>
            Save changes
          </button>
        </div>
      }
    >
      <div className="card-luv max-w-3xl p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key} className={f.area ? "sm:col-span-2" : undefined}>
              <label className="label-luv">{f.label}</label>
              {f.area ? (
                <textarea className="field h-20" value={draft[f.key]} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} />
              ) : (
                <input className="field" value={draft[f.key]} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} />
              )}
            </div>
          ))}
        </div>
        <p className="mt-5 text-xs text-muted-foreground">
          This is a frontend demo — settings live in React state and reset on reload.
        </p>
      </div>
    </AdminLayout>
  );
}
