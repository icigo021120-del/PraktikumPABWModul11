import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { alertErr, btn, btnDanger, btnLight, card, input } from "../styles";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const today = new Date().toISOString().slice(0, 10);

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loan, setLoan] = useState({ tanggal_pinjam: today, tanggal_kembali: "" });

  useEffect(() => {
    async function loadBook() {
      try {
        setBook(await apiRequest(`/books/${id}`));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id]);

  async function handleDelete() {
    if (!window.confirm("Hapus buku ini beserta sampulnya?")) return;
    setError("");
    setBusy(true);
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  async function handleBorrow(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: book.id,
          tanggal_pinjam: loan.tanggal_pinjam,
          tanggal_kembali: loan.tanggal_kembali || null,
        }),
      });
      navigate("/loans");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="text-center py-16 text-gray-500">Memuat buku...</p>;

  if (!book) {
    return (
      <div className={`max-w-xl mx-auto text-center ${card}`}>
        <div className={alertErr}>{error || "Buku tidak ditemukan"}</div>
        <Link to="/" className="text-primary-600 hover:underline">← Kembali ke daftar buku</Link>
      </div>
    );
  }

  return (
    <article className={`max-w-3xl mx-auto ${card}`}>
      <Link to="/" className="text-sm text-gray-500 hover:text-primary-600">← Kembali ke Semua Buku</Link>
      {error && <div className={`mt-4 ${alertErr}`}>{error}</div>}

      <div className="mt-4 flex flex-col sm:flex-row gap-6">
        {book.cover_url ? (
          <img src={book.cover_url} alt={book.judul} className="w-48 rounded-lg border border-gray-200 object-cover" />
        ) : (
          <div className="w-48 h-64 flex items-center justify-center bg-gray-100 rounded-lg text-gray-400 text-sm">
            Tanpa sampul
          </div>
        )}
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold">{book.judul}</h1>
          <p>Penulis: {book.penulis}</p>
          <p>Penerbit: {book.penerbit}</p>
          <p>Tahun terbit: {book.tahun_terbit}</p>
          <p>Stok: <b>{book.stok}</b></p>
        </div>
      </div>

      {token && (
        <>
          <div className="flex gap-3 mt-6 pb-5 border-b border-gray-100">
            <Link to={`/books/${id}/edit`} className={btnLight}>Edit Buku</Link>
            <button onClick={handleDelete} disabled={busy} className={btnDanger}>Hapus Buku</button>
          </div>

          <form onSubmit={handleBorrow} className="mt-5 grid gap-4 sm:grid-cols-3 items-end">
            <div>
              <label className="block mb-2 text-sm font-medium">Tanggal pinjam</label>
              <input type="date" value={loan.tanggal_pinjam} required className={input}
                onChange={(e) => setLoan((c) => ({ ...c, tanggal_pinjam: e.target.value }))} />
            </div>
            <div>
              <label className="block mb-2 text-sm font-medium">Tanggal kembali</label>
              <input type="date" value={loan.tanggal_kembali} min={loan.tanggal_pinjam} className={input}
                onChange={(e) => setLoan((c) => ({ ...c, tanggal_kembali: e.target.value }))} />
            </div>
            <button type="submit" disabled={busy} className={btn}>Pinjam Buku</button>
          </form>
        </>
      )}
    </article>
  );
}