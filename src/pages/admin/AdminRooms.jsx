import { useEffect, useState } from "react";
import { api, uploadImage } from "../../services/api.js";
import { money } from "./helpers.jsx";
import { useConfirm } from "../../components/ConfirmDialog.jsx";

const TYPES = ["Standard", "Deluxe", "Suite", "Family", "Presidential"];
const empty = { name: "", type: "Standard", pricePerNight: "", capacity: 2, totalUnits: 1, description: "", amenities: "", images: [], isActive: true };

export default function AdminRooms() {
  const confirm = useConfirm();
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(null); // null = modal closed
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const load = () => api("/admin/rooms").then(setRooms).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const openNew = () => { setError(""); setForm({ ...empty }); };
  const openEdit = (r) => { setError(""); setForm({ ...r, amenities: r.amenities.join(", "), images: r.images?.length ? r.images : r.image ? [r.image] : [] }); };

  const onFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const { url } = await uploadImage(file, "rooms");
      setForm((f) => ({ ...f, images: [...f.images, url].slice(0, 3) }));
    } catch (err) { setError(err.message); }
    finally { setUploading(false); }
  };
  const removeImage = (i) => setForm((f) => ({ ...f, images: f.images.filter((_, x) => x !== i) }));

  const save = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.images.length) { setError("Please add at least 1 photo (3 recommended)"); return; }
    const body = {
      ...form,
      pricePerNight: Number(form.pricePerNight),
      capacity: Number(form.capacity),
      totalUnits: Number(form.totalUnits || 1),
      amenities: form.amenities.split(",").map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (form.id) await api(`/admin/rooms/${form.id}`, { method: "PUT", body });
      else await api("/admin/rooms", { method: "POST", body });
      setForm(null);
      load();
    } catch (err) { setError(err.message); }
  };

  const remove = async (r) => {
    if (!(await confirm({ title: `Delete "${r.name}"?`, message: "This cannot be undone.", confirmText: "Delete room", tone: "danger" }))) return;
    setError("");
    try { await api(`/admin/rooms/${r.id}`, { method: "DELETE" }); load(); }
    catch (err) { setError(err.message); }
  };

  const toggle = async (r) => {
    setError("");
    try { await api(`/admin/rooms/${r.id}`, { method: "PUT", body: { ...r, isActive: !r.isActive } }); load(); }
    catch (err) { setError(err.message); }
  };

  return (
    <>
      <div className="row-between">
        <h1>Rooms</h1>
        <button className="btn primary" onClick={openNew}>Add room</button>
      </div>
      {error && !form && <p className="error">{error}</p>}

      <div className="table-wrap">
        <table className="stack">
          <thead><tr><th>Room</th><th>Type</th><th>Price / night</th><th>Guests</th><th>Rooms of this type</th><th>Visible on site</th><th></th></tr></thead>
          <tbody>
            {rooms.map((r) => (
              <tr key={r.id}>
                <td data-label="Room"><strong>{r.name}</strong><div className="muted small">{r.amenities.join(", ")}</div></td>
                <td data-label="Type">{r.type}</td>
                <td data-label="Price / night">{money(r.pricePerNight)}</td>
                <td data-label="Guests">{r.capacity}</td>
                <td data-label="Rooms of this type">{r.totalUnits || 1}</td>
                <td data-label="Visible on site">
                  <button className={`btn small ${r.isActive ? "" : "ghost"}`} onClick={() => toggle(r)}>
                    {r.isActive ? "Active" : "Hidden"}
                  </button>
                </td>
                <td className="actions" data-label="">
                  <button className="btn small" onClick={() => openEdit(r)}>Edit</button>
                  <button className="btn small danger" onClick={() => remove(r)}>Delete</button>
                </td>
              </tr>
            ))}
            {!rooms.length && <tr><td colSpan="7" className="muted">No rooms yet. Click "Add room".</td></tr>}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="modal-bg" onClick={() => setForm(null)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <h2>{form.id ? "Edit room" : "Add room"}</h2>
            {error && <p className="error">{error}</p>}
            <label>Room name<input required value={form.name} onChange={set("name")} /></label>
            <div className="grid2">
              <label>Type
                <select value={form.type} onChange={set("type")}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
              </label>
              <label>Max guests<input type="number" min="1" required value={form.capacity} onChange={set("capacity")} /></label>
            </div>
            <label>How many rooms of this type do you have?<input type="number" min="1" required value={form.totalUnits ?? 1} onChange={set("totalUnits")} /></label>
            <label>Price per night (₹)<input type="number" min="1" required value={form.pricePerNight} onChange={set("pricePerNight")} /></label>
            <label>Description<textarea rows="3" value={form.description} onChange={set("description")} /></label>
            <label>Amenities (comma separated)<input value={form.amenities} onChange={set("amenities")} placeholder="WiFi, AC, TV" /></label>
            <div className="photos">
              <span>Photos (3 recommended, first one is the cover)</span>
              <div className="photo-slots">
                {[0, 1, 2].map((i) =>
                  form.images[i] ? (
                    <div className="slot" key={i}>
                      <img src={form.images[i]} alt="" />
                      <button type="button" className="btn small danger" onClick={() => removeImage(i)}>Remove</button>
                    </div>
                  ) : (
                    <label className="slot empty" key={i}>
                      {uploading ? "Uploading..." : "+ Add photo"}
                      <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onFile} disabled={uploading} />
                    </label>
                  )
                )}
              </div>
            </div>
            <label className="check"><input type="checkbox" checked={form.isActive} onChange={set("isActive")} /> Show this room on the website</label>
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="btn primary">Save room</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
