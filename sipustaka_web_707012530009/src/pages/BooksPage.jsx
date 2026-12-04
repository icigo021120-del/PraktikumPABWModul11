import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { alertErr, card } from "../styles";

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        setBooks(await apiRequest("/books"));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBooks();
  }, []);

  return (
    <section>
      <h1 className="text-3xl font-extrabold mb-6">Daftar Buku</h1>
      {error && <div className={alertErr}><b>Error:</b> {error}</div>}
      {loading ? (
        <p className="text-gray-500">Memuat buku...</p>
      ) : books.length === 0 && !error ? (
        <p className="text-gray-500">Belum ada buku.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <article key={book.id} className={`${card} flex flex-col gap-3`}>
              {book.cover_url ? (
                <img src={book.cover_url} alt={book.judul} className="h-48 w-full object-cover rounded-lg" />
              ) : (
                <div className="h-48 flex items-center justify-center bg-gray-100 rounded-lg text-gray-400 text-sm">
                  Tanpa sampul
                </div>
              )}
              <h2 className="text-xl font-bold">
                <Link to={`/books/${book.id}`} className="hover:text-primary-600">{book.judul}</Link>
              </h2>
              <p className="text-sm text-gray-500">{book.penulis} · {book.penerbit} ({book.tahun_terbit})</p>
              <p className="text-sm">Stok: <b>{book.stok}</b></p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}