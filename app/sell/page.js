"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import { formatAr, useCartState, useAuth, CATEGORIES } from "../../lib/store";
import { supabase } from "../../lib/supabase";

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
  const { user, profile, loading: authLoading } = useAuth();

  const [listings, setListings] = useState([]);
  const [form, setForm] = useState({ title: "", category: "", price: "", description: "" });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const activeListings = listings.filter((l) => !l.is_sold);
  const soldListings = listings.filter((l) => l.is_sold);
  const totalRevenue = soldListings.reduce((s, l) => s + Number(l.price), 0);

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

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({ ...prev, image: "Soro rajaloha: sary (jpg, png, webp…)" }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: "Ny sary dia tsy mety mihoatra ny 5 Mo." }));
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

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Ny anaran-tena dia ilaina";
    if (!form.category) e.category = "Safidio ny sokajy";
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0)
      e.price = "Vidiny tsy mety";
    return e;
  };

  const handlePublish = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);

    try {
      let imageUrl = null;
      if (imageFile) {
        const ext = imageFile.name.split(".").pop().toLowerCase();
        const filePath = `${user.id}/${Date.now()}.${ext}`;
        const { data: uploadData, error: uploadErr } = await supabase.storage
          .from("product-images")
          .upload(filePath, imageFile);
        if (uploadErr) throw uploadErr;
        const { data } = supabase.storage.from("product-images").getPublicUrl(filePath);
        imageUrl = data.publicUrl;
      }

      const { error: insertErr } = await supabase
        .from("products")
        .insert({
          seller_id: user.id,
          title: form.title.trim(),
          category: form.category,
          price: Number(form.price),
          description: form.description.trim(),
          image_url: imageUrl,
          is_sold: false,
        });
      if (insertErr) throw insertErr;

      setForm({ title: "", category: "", price: "", description: "" });
      removeImage();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      await fetchListings();
    } catch (err) {
      setErrors({ submit: err.message || "Hadisoana nandritra ny panehoan'ny teny" });
    } finally {
      setLoading(false);
    }
  };

  const markSold = async (id) => {
    const { error } = await supabase
      .from("products")
      .update({ is_sold: true })
      .eq("id", id);
    if (!error) await fetchListings();
  };

  const deleteListing = async (id) => {
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);
    if (!error) await fetchListings();
  };

  if (authLoading) return <div>Mijery…</div>;
  if (!user) return <div>Tsy maka hiditra. <a href="/login">Hiditra</a></div>;

  return (
    <>
      <Navbar cartCount={cartCount} />
      <main className="page">
        <div className="container">
          <button className="back-btn" onClick={() => router.back()}>
            <i className="fas fa-arrow-left" /> Hiverina
          </button>

          <div className="page-header">
            <h1 className="page-title">Toerana mivaro-baraka</h1>
          </div>

          <div className="stats-grid">
            <StatCard icon="fa-tag" label="Miharona" value={activeListings.length} />
            <StatCard icon="fa-check-circle" label="Nivaro" value={soldListings.length} />
            <StatCard icon="fa-wallet" label="Renibay" value={formatAr(totalRevenue)} />
          </div>

          <section className="section">
            <h2 className="section-title">Mamoaka fipanondroana</h2>
            <form className="glass card-pad sell-form" onSubmit={handlePublish} noValidate>
              {success && (
                <div className="alert alert-success">
                  <i className="fas fa-check" /> Fipanondroana namothana!
                </div>
              )}
              {errors.submit && (
                <div className="alert alert-error">
                  <i className="fas fa-exclamation" /> {errors.submit}
                </div>
              )}

              <div className="field-group">
                <label className="field-label">Anarana-tena</label>
                <input
                  className={`field ${errors.title ? "field-error" : ""}`}
                  type="text"
                  placeholder="Ohatra: Telefaonina Samsung Galaxy A54"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
                {errors.title && <span className="field-hint error">{errors.title}</span>}
              </div>

              <div className="field-group">
                <label className="field-label">Sokajy</label>
                <select
                  className={`field ${errors.category ? "field-error" : ""}`}
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="">-- Safidio sokajy --</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
                {errors.category && <span className="field-hint error">{errors.category}</span>}
              </div>

              <div className="field-group">
                <label className="field-label">Vidiny (Ar)</label>
                <input
                  className={`field ${errors.price ? "field-error" : ""}`}
                  type="number"
                  min="0"
                  placeholder="Ohatra: 45000"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
                {errors.price && <span className="field-hint error">{errors.price}</span>}
              </div>

              <div className="field-group">
                <label className="field-label">Famaritana <span className="muted">(sarotra-bona)</span></label>
                <textarea
                  className="field"
                  rows={4}
                  placeholder="Faritano ny zavatra: fanampiana, toetra, sns…"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label">Sary</label>
                <div className="upload-zone" onClick={() => fileInputRef.current?.click()}>
                  {imagePreview ? (
                    <>
                      <div style={{ position: "relative", width: "200px", height: "200px", margin: "0 auto" }}>
                        <Image src={imagePreview} alt="Jiro" fill style={{ objectFit: "cover" }} />
                      </div>
                      <button type="button" className="btn btn-danger btn-sm" onClick={(e) => { e.preventDefault(); removeImage(); }}>
                        Foretsina
                      </button>
                    </>
                  ) : (
                    <p>👉 Tsindrio rehefa hividy sary</p>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ display: "none" }}
                />
                {errors.image && <span className="field-hint error">{errors.image}</span>}
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading
                  ? <><i className="fas fa-spinner fa-spin" /> Miloading…</>
                  : <><i className="fas fa-paper-plane" /> Mamoaka</>}
              </button>
            </form>
          </section>

          {listings.length > 0 && (
            <section className="section">
              <h2 className="section-title">Ny fipanondroanaiko</h2>
              <div className="items-list">
                {listings.map((l) => (
                  <div key={l.id} className="glass card-pad seller-item">
                    <div className="seller-item-info">
                      <strong>{l.title}</strong>
                      <span className="muted">{CATEGORIES.find((c) => c.slug === l.category)?.name || l.category}</span>
                      <span className="seller-item-price">{formatAr(l.price)}</span>
                    </div>
                    <div className="seller-item-actions">
                      <span className={`status-badge ${l.is_sold ? "sold" : "active"}`}>
                        {l.is_sold ? "Nivaro" : "Miharona"}
                      </span>
                      {!l.is_sold && (
                        <button className="btn btn-ghost btn-sm" onClick={() => markSold(l.id)}>
                          Mare nivaro
                        </button>
                      )}
                      <button className="btn btn-danger btn-sm" onClick={() => deleteListing(l.id)}>
                        <i className="fas fa-trash" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </>
  );
}