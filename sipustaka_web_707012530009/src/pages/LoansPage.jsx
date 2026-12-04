import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { alertErr, btn, btnDanger, card } from "../styles";

export default function LoansPage() {
  const { user } = useAuth();
  const [loans, setLoans] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadLoans() {
    try {
      setLoans(await apiRequest("/loans"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLoans();
  }, []);

  async function handleReturn(id) {
    setError("");
    try {
      await apiRequest(`/loans/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Dikembalikan" }),
      });
      await loadLoans();
    } catch (err) {
      setError(err.message); // contoh: 403 dari Laravel
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Hapus data peminjaman ini?")) return;
    setError("");
    try {
      await apiRequest(`/loans/${id}`, { method: "DELETE" });
      await loadLoans();
    } catch (err) {
      setError(err.message);
    }
  }

  const visible = showAll
    ? loans
    : loans.filter((l) => Number(l.user_id) === Number(user?.id));

  return (
    <section className={card}>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">{showAll ? "Semua Peminjaman" : "Peminjaman Saya"}</h1>
        <label className="text-sm flex items-center gap-2">
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
          Tampilkan semua pengguna
        </label>
      </div>

      {error && <div className={alertErr}><b>Error:</b> {error}</div>}

      {loading ? (
        <p className="text-gray-500">Memuat peminjaman...</p>
      ) : visible.length === 0 ? (
        <p className="text-gray-500">
          Belum ada peminjaman. <Link to="/" className="text-primary-600 hover:underline">Cari buku</Link>
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="p-3">Buku</th>
                <th className="p-3">Peminjam</th>
                <th className="p-3">Tgl Pinjam</th>
                <th className="p-3">Tgl Kembali</th>
                <th className="p-3">Status</th>
                <th className="p-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((l) => (
                <tr key={l.id} className="border-t border-gray-100">
                  <td className="p-3">{l.book?.judul}</td>
                  <td className="p-3">{l.user?.name}</td>
                  <td className="p-3">{l.tanggal_pinjam}</td>
                  <td className="p-3">{l.tanggal_kembali || "-"}</td>
                  <td className="p-3">{l.status}</td>
                  <td className="p-3 flex gap-2">
                    {l.status === "Dipinjam" && (
                      <button onClick={() => handleReturn(l.id)} className={btn}>Kembalikan</button>
                    )}
                    <button onClick={() => handleDelete(l.id)} className={btnDanger}>Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}