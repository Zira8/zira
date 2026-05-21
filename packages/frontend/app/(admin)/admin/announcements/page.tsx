"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { endpoints } from "@/lib/api";
import { toast } from "sonner";

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [form, setForm] = useState({ title: "", content: "", priority: 0, isActive: true });
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => {
    endpoints.admin.announcements().then(r => setAnnouncements(r.data.data?.announcements || [])).catch(() => {});
  }, []);

  async function save() {
    try {
      let res;
      if (editing) res = await endpoints.admin.updateAnnouncement(editing, form);
      else res = await endpoints.admin.createAnnouncement(form);
      if (res.data.success) {
        toast.success(editing ? "Updated" : "Created");
        if (!editing) setAnnouncements(p => [res.data.data?.announcement, ...p]);
        else setAnnouncements(p => p.map(a => a.id === editing ? res.data.data?.announcement : a));
        setForm({ title: "", content: "", priority: 0, isActive: true });
        setEditing(null);
      }
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
  }

  async function remove(id: string) {
    if (!confirm("Delete this announcement?")) return;
    try {
      const res = await endpoints.admin.deleteAnnouncement(id);
      if (res.data.success) { toast.success("Deleted"); setAnnouncements(p => p.filter(a => a.id !== id)); }
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Announcements</h1>
      <GlassCard className="p-6">
        <h3 className="font-semibold text-white mb-4">{editing ? "Edit" : "New"} Announcement</h3>
        <div className="space-y-4">
          <input type="text" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Title" className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" />
          <textarea value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} placeholder="Content" rows={3} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" />
          <div className="flex gap-4">
            <input type="number" value={form.priority} onChange={e => setForm(p => ({ ...p, priority: parseInt(e.target.value) }))} placeholder="Priority" className="px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50 w-32" />
            <label className="flex items-center gap-2 text-sm text-neutral-400">
              <input type="checkbox" checked={form.isActive} onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))} className="rounded border-white/20 bg-white/5" /> Active
            </label>
          </div>
          <div className="flex gap-2">
            <GradientButton size="sm" onClick={save}>{editing ? "Update" : "Create"}</GradientButton>
            {editing && <GradientButton variant="outline" size="sm" onClick={() => { setEditing(null); setForm({ title: "", content: "", priority: 0, isActive: true }); }}>Cancel</GradientButton>}
          </div>
        </div>
      </GlassCard>
      <div className="space-y-3">
        {announcements.map((a) => (
          <GlassCard key={a.id} className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-medium text-white">{a.title}</h4>
                <p className="text-sm text-neutral-400 mt-1">{a.content}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className={`text-xs px-2 py-0.5 rounded border ${a.isActive ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-gray-500/20 text-gray-400 border-gray-500/30"}`}>{a.isActive ? "Active" : "Inactive"}</span>
                  <span className="text-xs text-neutral-500">Priority: {a.priority}</span>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => { setEditing(a.id); setForm({ title: a.title, content: a.content, priority: a.priority, isActive: a.isActive }); }} className="px-2 py-1 text-xs rounded bg-purple-500/20 text-purple-400 hover:bg-purple-500/30">Edit</button>
                <button onClick={() => remove(a.id)} className="px-2 py-1 text-xs rounded bg-red-500/20 text-red-400 hover:bg-red-500/30">Delete</button>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
