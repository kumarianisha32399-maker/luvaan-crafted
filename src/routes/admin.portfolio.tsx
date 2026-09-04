import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AdminLayout, StatusPill } from "@/components/admin/AdminLayout";
import { useStore } from "@/store/StoreContext";
import { imageLibrary, portfolioCategories, resolveImage, type PortfolioItem } from "@/data/mock";

export const Route = createFileRoute("/admin/portfolio")({
  head: () => ({
    meta: [
      { title: "Portfolio — LUVAAN Admin" },
      { name: "description", content: "Add, edit and publish LUVAAN portfolio projects for the public portfolio page." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "LUVAAN Portfolio Management" },
      { property: "og:description", content: "Manage the LUVAAN portfolio projects." },
    ],
  }),
  component: AdminPortfolio,
});

const imageKeys = Object.keys(imageLibrary);

function AdminPortfolio() {
  const { portfolio, setPortfolio, notify } = useStore();
  const [editing, setEditing] = useState<PortfolioItem | null>(null);
  const [filter, setFilter] = useState("All");

  const rows = portfolio.filter((p) => filter === "All" || p.category === filter);

  const save = () => {
    if (!editing) return;
    setPortfolio((prev) => prev.map((p) => (p.id === editing.id ? editing : p)));
    notify("Project saved");
    setEditing(null);
  };

  return (
    <AdminLayout
      title="Portfolio"
      subtitle={`${portfolio.length} projects · ${portfolio.filter((p) => p.published).length} published`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <select className="field w-44 py-2" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option>All</option>
            {portfolioCategories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <button
            className="btn-primary px-4 py-2 text-xs"
            onClick={() => {
              const item: PortfolioItem = {
                id: `PF-${Date.now()}`,
                title: "New project",
                category: portfolioCategories[0] ?? "Lifestyle Footwear",
                description: "",
                image: "sneaker",
                published: false,
              };
              setPortfolio((prev) => [item, ...prev]);
              setEditing(item);
            }}
          >
            Add project
          </button>
        </div>
      }
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((p) => (
          <div key={p.id} className="card-luv overflow-hidden">
            <img src={resolveImage(p.image)} alt={p.title} className="h-40 w-full object-cover" loading="lazy" />
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold">{p.title}</h3>
                <StatusPill value={p.published ? "Published" : "Draft"} />
              </div>
              <p className="mt-1 text-xs tracking-wide text-muted-foreground uppercase">{p.category}</p>
              <p className="mt-2 text-sm text-muted-foreground">{p.description}</p>
              <div className="mt-4 flex gap-2">
                <button className="btn-outline px-4 py-2 text-xs" onClick={() => setEditing(p)}>Edit</button>
                <button
                  className="btn-ghost text-xs"
                  onClick={() => {
                    setPortfolio((prev) => prev.map((x) => (x.id === p.id ? { ...x, published: !x.published } : x)));
                    notify(`${p.title} ${p.published ? "unpublished" : "published"}`);
                  }}
                >
                  {p.published ? "Unpublish" : "Publish"}
                </button>
                <button
                  className="btn-ghost text-xs text-destructive"
                  onClick={() => { setPortfolio((prev) => prev.filter((x) => x.id !== p.id)); notify("Project deleted"); }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-charcoal/50 p-4 backdrop-blur-sm">
          <div className="card-luv my-8 w-full max-w-xl p-6">
            <h2 className="text-lg font-semibold">Edit project</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label-luv">Title</label>
                <input className="field" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </div>
              <div>
                <label className="label-luv">Category</label>
                <select className="field" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                  {portfolioCategories.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label-luv">Image key</label>
                <select className="field" value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })}>
                  {imageKeys.map((k) => <option key={k}>{k}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label-luv">Description</label>
                <textarea className="field h-24" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </div>
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} />
                Published on public portfolio page
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn-outline px-5 py-2 text-xs" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn-primary px-5 py-2 text-xs" onClick={save}>Save project</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
