"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import { formatAr, useCartState, CATEGORIES } from "../../lib/store";
import { supabase } from "../../lib/supabase";
import { useProtectedRoute } from "../../hooks/useProtectedRoute";

function StatCard({ icon, label, value, sub }) {
  return (
    <div className="glass stat-card">
      <i className={`fas ${icon} stat-icon`} />
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
      <div className="stat-label muted">{label}</div>
    </div>
  );
}

export default function SellPage() {
  const router = useRouter();
  const { cartCount } = useCartState();
  const { user, profile, loading: authLoading } = useProtectedRoute();

  const [listings, setListings]   = useState([]);
  const [form, setForm]           = useState({ title: "", category: "", price: "", description: "" });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors]       = useState({});
  const [published, setPublished] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const activeListings  = listings.filter((l) => !l.is_sold);
  const soldListings    = listings.filter((l) => l.is_sold);
  const totalRevenue    = soldListings.reduce((s, l) => s + Number(l.price), 0);

  // ── Charger les annonces du vendeur ──────────────────────
  useEffect(() => {
    if (user) fetchListings();
  }, [user]);

  async function fetchListings() {
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false });
    if (data) setListings(data);
  }

  // ── Image sélectionnée ───────────────────────────────────
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({ ...prev, image: "Sary ihany no azo alefa (jpg, png, webp...)." }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: "Tsy mahazo mihoatra ny 5 Mo ny sary." }));
      return;
    }
    setErrors((prev) => { const { image: _, ...rest } = prev; return rest; });
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Validation ───────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.title.trim())    e.title    = "Ilaina ny lohateny";
    if (!form.category)        e.category = "Misafidiana sokajy";
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0)
      e.price = "Tsy mety ny vidiny";
    return e;
  };

  // ── Publication ──────────────────────────────────────────
  const handlePublish = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSubmitting(true);

    try {
      let imageUrl = null;

      // 1. Upload photo si sélectionnée
      if (imageFile) {
        const ext      = imageFile.name.split(".").pop().toLowerCase();
        const filePath = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("product-images")
          .upload(filePath, imageFile, { upsert: false });
        if (uploadErr) throw uploadErr;

        const { data: urlData } = supabase.storage
          .from("product-images")
          .getPublicUrl(filePath);
        imageUrl = urlData.publicUrl;
      }

      // 2. Insérer le produit
      const { error: insertErr } = await supabase.from("products").insert({
        seller_id:   user.id,
        title:       form.title.trim(),
        category:    form.category,
        price:       Number(form.price),
        description: form.description.trim() || null,
        image_url:   imageUrl,
      });
      if (insertErr) throw insertErr;

      setForm({ title: "", category: "", price: "", description: "" });
      removeImage();
      setErrors({});
      setPublished(true);
      setTimeout(() => setPublished(false), 2500);
      fetchListings();
    } catch (err) {
      setErrors({ submit: err.message || "Nisy olana nandritra ny famoahana." });
    } finally {
      setSubmitting(false);
    }
  };

  // ── Marquer vendu ────────────────────────────────────────
  const handleMarkSold = async (id) => {
    await supabase.from("products").update({ is_sold: true }).eq("id", id);
    fetchListings();
  };

  // ── Supprimer ────────────────────────────────────────────
  const handleDelete = async (id) => {
    await supabase.from("products").delete().eq("id", id);
    fetchListings();
  };

  // ── Garde auth ───────────────────────────────────────────
  if (authLoading) {
    return <main className="page page-centered"><div className="container container-sm"><div className="glass card-pad empty-state"><i className="fas fa-spinner fa-spin" /><p>Mampiditra...</p></div></div></main>;
  }

  if (!user) {
    return null;
  }

  const sellerName = profile
    ? `${profile.first_name} ${profile.last_name}`
    : user?.email ?? "";

  return (
    <>
      <Navbar cartCount={cartCount} />
      <main className="page">
        <div className="container">
          <button className="back-btn" onClick={() => router.back()}>
            <i className="fas fa-arrow-left" /> Hiverina
          </button>

          <div className="page-header">
            <h1 className="page-title">Toeran'ny mpivarotra</h1>
            {sellerName && <p className="muted">Niditra tamin'ny anarana <strong>{sellerName}</strong></p>}
          </div>

          <div className="stats-grid">
            <StatCard icon="fa-tag" label="Mavitrika" value={activeListings.length} />
            <StatCard icon="fa-check-circle" label="Lafo" value={soldListings.length} />
            <StatCard icon="fa-wallet" label="Vola azo" value={formatAr(totalRevenue)} />
          </div>

          <section className="section">
            <h2 className="section-title">Hamoaka entana</h2>
            <form className="glass card-pad sell-form" onSubmit={handlePublish} noValidate>

              {published && (
                <div className="alert alert-success">
                  <i className="fas fa-check" /> Tafavoaka tsara ny entana!
                </div>
              )}
              {errors.submit && (
                <div className="alert alert-error">
                  <i className="fas fa-circle-exclamation" /> {errors.submit}
                </div>
              )}

              <div className="field-group">
                <label className="field-label">Sary lehibe <span className="muted">(tsy voatery)</span></label>
                {imagePreview ? (
                  <div className="image-preview-wrapper">
                    <Image src={imagePreview} alt="Topi-maso" width={320} height={200} className="image-preview" style={{ objectFit: "cover", borderRadius: "12px", width: "100%", height: "200px" }} />
                    <button type="button" className="btn btn-ghost btn-sm image-remove-btn" onClick={removeImage}>
                      <i className="fas fa-times" /> Esory
                    </button>
                  </div>
                ) : (
                  <div
                    className="upload-zone"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      if (file) { const fake = { target: { files: [file] } }; handleImageChange(fake); }
                    }}
                  >
                    <i className="fas fa-cloud-arrow-up" />
                    <span>Tsindrio na sintonina eto ny sary</span>
                    <span className="muted">JPG, PNG, WEBP — 5 Mo fara-fahabetsany</span>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleImageChange}
                />
                {errors.image && <span className="field-hint error">{errors.image}</span>}
              </div>

              <div className="field-group">
                <label className="field-label">Lohatenin'ny entana <span className="required">*</span></label>
                <input
                  className={`field ${errors.title ? "field-error" : ""}`}
                  type="text"
                  placeholder="Ohatra: Smartphone Samsung Galaxy A54"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
                {errors.title && <span className="field-hint error">{errors.title}</span>}
              </div>

              <div className="field-row">
                <div className="field-group">
                  <label className="field-label">Sokajy <span className="required">*</span></label>
                  <select
                    className={`field ${errors.category ? "field-error" : ""}`}
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="">-- Misafidiana --</option>
                    {CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                  {errors.category && <span className="field-hint error">{errors.category}</span>}
                </div>
                <div className="field-group">
                  <label className="field-label">Vidiny (Ar) <span className="required">*</span></label>
                  <input
                    className={`field ${errors.price ? "field-error" : ""}`}
                    type="number"
                    min="1"
                    placeholder="Ohatra: 45 000"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                  {errors.price && <span className="field-hint error">{errors.price}</span>}
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">Fanazavana <span className="muted">(tsy voatery)</span></label>
                <textarea
                  className="field"
                  rows={4}
                  placeholder="Toetr'ilay entana, antsipiriany, sy fepetra..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                {submitting
                  ? <><i className="fas fa-spinner fa-spin" /> Mandefa...</>
                  : <><i className="fas fa-paper-plane" /> Hamoaka entana</>}
              </button>
            </form>
          </section>

          {listings.length > 0 && (
            <section className="section">
              <h2 className="section-title">Ireo entako</h2>
              <div className="items-list">
                {listings.map((l) => (
                  <div key={l.id} className="glass card-pad seller-item">
                    {l.image_url && (
                      <div className="seller-item-thumb">
                        <Image src={l.image_url} alt={l.title} width={60} height={60} style={{ objectFit: "cover", borderRadius: "8px" }} />
                      </div>
                    )}
                    <div className="seller-item-info">
                      <strong>{l.title}</strong>
                      <span className="muted">{CATEGORIES.find((c) => c.slug === l.category)?.name || l.category}</span>
                      <span className="seller-item-price">{formatAr(l.price)}</span>
                    </div>
                    <div className="seller-item-actions">
                      <span className={`status-badge ${l.is_sold ? "sold" : "active"}`}>
                        {l.is_sold ? "Lafo" : "Mavitrika"}
                      </span>
                      {!l.is_sold && (
                        <button className="btn btn-ghost btn-sm" onClick={() => handleMarkSold(l.id)}>
                          Mariho hoe lafo
                        </button>
                      )}
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(l.id)}>
                        <i className="fas fa-trash" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {listings.length === 0 && !authLoading && (
            <div className="empty-state glass">
              <i className="fas fa-store" />
              <p>Tsy mbola manana entana navoaka ianao. Hamoaha ny voalohany.</p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

