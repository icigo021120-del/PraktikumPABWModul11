import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { alertErr, btn, card, input } from "../styles";

const ALLOWED_TYPES = ["image/jpeg", "image/png"];
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB, sama dengan max:2048 di Laravel
const EMPTY = { judul: "", penulis: "", penerbit: "", tahun_terbit: "", stok: 0 };

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [removeCover, setRemoveCover] = useState(false);
  const [hasCover, setHasCover] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setForm({
          judul: data.judul, penulis: data.penulis, penerbit: data.penerbit,
          tahun_terbit: data.tahun_terbit, stok: data.stok,
        });
        setPreview(data.cover_url || "");
        setHasCover(Boolean(data.cover_url));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id, isEdit]);

  function handleChange(e) {
    setForm((c) => ({ ...c, [e.target.name]: e.target.value }));
  }

  function handleFileChange(e) {
    const selected = e.target.files[0];
    if (!selected) return;
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setError("Sampul harus berformat jpg, jpeg, atau png.");
      e.target.value = "";
      return;
    }
    if (selected.size > MAX_SIZE) {
      setError("Ukuran sampul maksimal 2 MB.");
      e.target.value = "";
      return;
    }
    setError("");
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setRemoveCover(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (file) formData.append("cover", file);
    if (isEdit) {
      formData.append("_method", "PATCH"); // method spoofing
      if (!file && removeCover) formData.append("remove_cover", "1");
    }

    try {
      const data = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      navigate(`/books/${data.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="text-center py-16 text-gray-500">Memuat form...</p>;

  const TEXT_FIELDS = [
    ["judul", "text", "Judul"],
    ["penulis", "text", "Penulis"],
    ["penerbit", "text", "Penerbit"],
    ["tahun_terbit", "number", "Tahun Terbit"],
    ["stok", "number", "Stok"],
  ];

  return (
    <section className={`max-w-2xl mx-auto ${card}`}>
      <Link to={isEdit ? `/books/${id}` : "/"} className="text-sm text-gray-500 hover:text-primary-600">
        ← Batal & Kembali
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-bold">{isEdit ? "Edit Buku" : "Tambah Buku"}</h1>
      {error && <div className={alertErr}><b>Error:</b> {error}</div>}

      <form onSubmit={handleSubmit} className="space-y-5">
        {TEXT_FIELDS.map(([name, type, label]) => (
          <div key={name}>
            <label htmlFor={name} className="block mb-2 text-sm font-medium">{label}</label>
            <input id={name} name={name} type={type} min={type === "number" ? 0 : undefined}
              value={form[name]} onChange={handleChange} className={input} required />
          </div>
        ))}

        <div>
          <label htmlFor="cover" className="block mb-2 text-sm font-medium">
            Sampul (opsional, jpg/jpeg/png, maks. 2 MB)
          </label>
          <input id="cover" type="file" accept=".jpg,.jpeg,.png"
            onChange={handleFileChange} className={input} />
          {preview && !removeCover && (
            <img src={preview} alt="Pratinjau sampul" className="mt-3 h-48 rounded-lg border border-gray-200" />
          )}
          {isEdit && hasCover && !file && (
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={removeCover}
                onChange={(e) => setRemoveCover(e.target.checked)} />
              Hapus sampul saat ini
            </label>
          )}
        </div>

        <button type="submit" disabled={submitting} className={`w-full ${btn}`}>
          {submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Simpan Buku"}
        </button>
      </form>
    </section>
  );
}