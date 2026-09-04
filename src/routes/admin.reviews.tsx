import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AdminLayout, StatusPill, TableWrap } from "@/components/admin/AdminLayout";
import { useStore } from "@/store/StoreContext";

export const Route = createFileRoute("/admin/reviews")({
  head: () => ({
    meta: [
      { title: "Reviews — LUVAAN Admin" },
      { name: "description", content: "Approve, reject or delete customer reviews before they appear on LUVAAN product pages." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "LUVAAN Review Moderation" },
      { property: "og:description", content: "Moderate customer reviews for the LUVAAN demo store." },
    ],
  }),
  component: AdminReviews,
});

const filters = ["All", "Pending", "Approved", "Rejected"] as const;

function AdminReviews() {
  const { reviews, setReviews, products, notify } = useStore();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");

  const rows = reviews.filter((r) => filter === "All" || r.status === filter);
  const productName = (id: string) => products.find((p) => p.id === id)?.name ?? id;

  const setStatus = (id: string, status: "Pending" | "Approved" | "Rejected") => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    notify(`Review ${status.toLowerCase()}`);
  };

  return (
    <AdminLayout
      title="Reviews"
      subtitle={`${reviews.filter((r) => r.status === "Pending").length} pending · only approved reviews show publicly`}
      actions={
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                filter === f ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      }
    >
      <TableWrap>
        <thead className="bg-secondary text-xs tracking-wide text-muted-foreground uppercase">
          <tr>
            {["Review", "Product", "Author", "Rating", "Date", "Status", "Actions"].map((h) => (
              <th key={h} className="px-4 py-3 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-border align-top">
              <td className="px-4 py-3">
                <p className="font-medium">{r.title}</p>
                <p className="mt-1 max-w-md text-sm text-muted-foreground">{r.body}</p>
              </td>
              <td className="px-4 py-3 text-muted-foreground">{productName(r.productId)}</td>
              <td className="px-4 py-3">{r.author}</td>
              <td className="px-4 py-3">{"★".repeat(r.rating)}<span className="text-muted-foreground">{"★".repeat(5 - r.rating)}</span></td>
              <td className="px-4 py-3 text-muted-foreground">{r.date}</td>
              <td className="px-4 py-3"><StatusPill value={r.status} /></td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-2">
                  {r.status !== "Approved" && (
                    <button className="btn-ghost text-xs" onClick={() => setStatus(r.id, "Approved")}>Approve</button>
                  )}
                  {r.status !== "Rejected" && (
                    <button className="btn-ghost text-xs" onClick={() => setStatus(r.id, "Rejected")}>Reject</button>
                  )}
                  <button
                    className="btn-ghost text-xs text-destructive"
                    onClick={() => { setReviews((prev) => prev.filter((x) => x.id !== r.id)); notify("Review deleted"); }}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={7} className="px-4 py-10 text-center text-sm text-muted-foreground">No reviews in this view.</td></tr>
          )}
        </tbody>
      </TableWrap>
    </AdminLayout>
  );
}
