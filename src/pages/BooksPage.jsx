import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        const data = await apiRequest("/books");
        setBooks(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBooks();
  }, []);

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 overflow-hidden">
      <div className="py-8 px-4 mx-auto max-w-screen-xl lg:py-12 lg:px-6">
        <div className="mx-auto max-w-screen-sm text-center mb-8 lg:mb-12">
          <h1 className="mb-4 text-3xl lg:text-4xl tracking-tight font-extrabold text-gray-900 dark:text-white">
            Koleksi Buku
          </h1>
          <p className="font-light text-gray-500 sm:text-xl dark:text-gray-400">
            Jelajahi koleksi buku perpustakaan dan pinjam yang kamu suka.
          </p>
          {token && (
            <div className="mt-6 flex justify-center">
              <Link
                to="/books/new"
                className="inline-flex items-center gap-2 text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors"
              >
                + Tambah Buku
              </Link>
            </div>
          )}
        </div>

        {error && (
          <div
            className="p-4 mb-8 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200 dark:border-red-900"
            role="alert"
          >
            <span className="font-medium">Error:</span> {error}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center">
            <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">
              Memuat buku...
            </p>
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Belum ada buku
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Koleksi masih kosong.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <article
                key={book.id}
                className="flex flex-col overflow-hidden bg-white rounded-lg border border-gray-200 shadow-xs hover:shadow-md transition-shadow dark:bg-gray-800 dark:border-gray-700"
              >
                {book.cover_url ? (
                  <img
                    src={book.cover_url}
                    alt={book.judul}
                    className="w-full h-56 object-cover bg-gray-100 dark:bg-gray-700"
                  />
                ) : (
                  <div className="w-full h-56 flex items-center justify-center bg-gray-100 text-gray-400 text-sm dark:bg-gray-700">
                    Tanpa sampul
                  </div>
                )}

                <div className="flex flex-col flex-1 p-5">
                  <h2 className="mb-1 text-xl font-bold tracking-tight text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    <Link to={`/books/${book.id}`}>{book.judul}</Link>
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {book.penulis}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {book.penerbit} · {book.tahun_terbit}
                  </p>

                  <div className="flex justify-between items-center mt-auto pt-4">
                    <span
                      className={
                        book.stok > 0
                          ? "text-xs font-medium px-2.5 py-0.5 rounded-sm bg-emerald-100 text-emerald-800"
                          : "text-xs font-medium px-2.5 py-0.5 rounded-sm bg-red-100 text-red-800"
                      }
                    >
                      {book.stok > 0 ? `Stok: ${book.stok}` : "Stok habis"}
                    </span>
                    <Link
                      to={`/books/${book.id}`}
                      className="font-medium text-primary-600 dark:text-primary-500 hover:underline text-sm"
                    >
                      Lihat detail →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}