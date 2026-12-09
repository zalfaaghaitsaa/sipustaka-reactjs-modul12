import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setBook(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [id]);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Hapus buku ini beserta sampulnya? Tindakan ini tidak dapat dibatalkan.",
    );
    if (!confirmed) return;

    setError("");
    setBusy(true);

    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleBorrow() {
    setError("");
    setBusy(true);

    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: Number(id),
          // Format YYYY-MM-DD sesuai aturan 'date' di Laravel
          tanggal_pinjam: new Date().toLocaleDateString("sv-SE"),
        }),
      });
      navigate("/loans");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400">Memuat buku...</p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm text-center">
        <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400">
          {error || "Buku tidak ditemukan"}
        </div>
        <Link
          to="/"
          className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:underline font-medium"
        >
          ← Kembali ke daftar buku
        </Link>
      </div>
    );
  }

  return (
    <main className="p-6 lg:p-10 bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/"
          className="inline-flex items-center mb-6 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
        >
          ← Kembali ke Semua Buku
        </Link>

        {error && (
          <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200">
            <span className="font-medium">Error:</span> {error}
          </div>
        )}

        <div className="grid gap-8 md:grid-cols-3">
          <div className="md:col-span-1">
            {book.cover_url ? (
              <img
                src={book.cover_url}
                alt={book.judul}
                className="w-full rounded-lg border border-gray-200 dark:border-gray-700"
              />
            ) : (
              <div className="w-full h-72 flex items-center justify-center rounded-lg bg-gray-100 text-gray-400 text-sm dark:bg-gray-700">
                Tanpa sampul
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <h1 className="mb-4 text-3xl font-extrabold leading-tight text-gray-900 dark:text-white">
              {book.judul}
            </h1>

            <dl className="grid grid-cols-3 gap-y-2 text-sm text-gray-700 dark:text-gray-300">
              <dt className="font-medium text-gray-500">Penulis</dt>
              <dd className="col-span-2">{book.penulis}</dd>
              <dt className="font-medium text-gray-500">Penerbit</dt>
              <dd className="col-span-2">{book.penerbit}</dd>
              <dt className="font-medium text-gray-500">Tahun terbit</dt>
              <dd className="col-span-2">{book.tahun_terbit}</dd>
              <dt className="font-medium text-gray-500">Stok</dt>
              <dd className="col-span-2">
                {book.stok > 0 ? (
                  <span className="text-emerald-700 font-medium">
                    {book.stok} tersedia
                  </span>
                ) : (
                  <span className="text-red-700 font-medium">Habis</span>
                )}
              </dd>
            </dl>

            {token ? (
              <div className="flex flex-wrap items-center gap-3 mt-8">
                <button
                  onClick={handleBorrow}
                  disabled={busy || book.stok < 1}
                  className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-2.5 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {busy ? "Memproses..." : "Pinjam Buku"}
                </button>
                <Link
                  to={`/books/${id}/edit`}
                  className="text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 font-medium rounded-lg text-sm px-4 py-2.5 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 transition-colors"
                >
                  Edit Buku
                </Link>
                <button
                  onClick={handleDelete}
                  disabled={busy}
                  className="text-white bg-red-600 hover:bg-red-700 font-medium rounded-lg text-sm px-4 py-2.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Hapus Buku
                </button>
              </div>
            ) : (
              <p className="mt-8 text-sm text-gray-500 dark:text-gray-400">
                <Link
                  to="/login"
                  className="font-medium text-primary-600 hover:underline"
                >
                  Login
                </Link>{" "}
                untuk meminjam atau mengelola buku ini.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}