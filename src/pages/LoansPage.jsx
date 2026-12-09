import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

function formatDate(dateString) {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadLoans() {
    try {
      const data = await apiRequest("/loans");
      setLoans(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLoans();
  }, []);

  async function handleReturn(loan) {
    setError("");
    setSuccess("");
    setBusyId(loan.id);

    try {
      await apiRequest(`/loans/${loan.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Dikembalikan" }),
      });
      setSuccess(`Buku "${loan.book?.judul}" berhasil dikembalikan.`);
      await loadLoans();
    } catch (err) {
      // Pesan dari Laravel (misalnya 403 atau 422) ditampilkan apa adanya
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(loan) {
    const confirmed = window.confirm(
      "Hapus data peminjaman ini? Tindakan ini tidak dapat dibatalkan.",
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    setBusyId(loan.id);

    try {
      await apiRequest(`/loans/${loan.id}`, { method: "DELETE" });
      setSuccess("Peminjaman berhasil dihapus.");
      await loadLoans();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="p-6 lg:p-10 bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-2 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Peminjaman Saya
        </h1>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          Daftar buku yang kamu pinjam. Kembalikan buku setelah selesai membaca.
        </p>

        {error && (
          <div
            className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200"
            role="alert"
          >
            <span className="font-medium">Error:</span> {error}
          </div>
        )}

        {success && (
          <div className="p-4 mb-4 text-sm text-emerald-800 rounded-lg bg-emerald-50 dark:bg-gray-800 dark:text-emerald-400 border border-emerald-200">
            {success}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center">
            <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">
              Memuat peminjaman...
            </p>
          </div>
        ) : loans.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Belum ada peminjaman
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Pilih buku di daftar koleksi, lalu klik Pinjam Buku.
            </p>
            <Link
              to="/"
              className="inline-flex mt-6 text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-4 py-2"
            >
              Lihat Koleksi Buku
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {loans.map((loan) => {
              const returned = loan.status === "Dikembalikan";
              const busy = busyId === loan.id;

              return (
                <li
                  key={loan.id}
                  className="flex flex-col gap-4 p-5 bg-white rounded-lg border border-gray-200 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:bg-gray-800 dark:border-gray-700"
                >
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                      <Link
                        to={`/books/${loan.book_id}`}
                        className="hover:text-primary-600 dark:hover:text-primary-400"
                      >
                        {loan.book?.judul || `Buku #${loan.book_id}`}
                      </Link>
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {loan.book?.penulis}
                    </p>
                    <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                      Dipinjam: {formatDate(loan.tanggal_pinjam)}
                      {returned &&
                        ` · Dikembalikan: ${formatDate(loan.tanggal_kembali)}`}
                    </p>
                    <span
                      className={
                        returned
                          ? "inline-block mt-2 text-xs font-medium px-2.5 py-0.5 rounded-sm bg-emerald-100 text-emerald-800"
                          : "inline-block mt-2 text-xs font-medium px-2.5 py-0.5 rounded-sm bg-amber-100 text-amber-800"
                      }
                    >
                      {loan.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {!returned && (
                      <button
                        onClick={() => handleReturn(loan)}
                        disabled={busy}
                        className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-4 py-2 transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {busy ? "Memproses..." : "Kembalikan"}
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(loan)}
                      disabled={busy}
                      className="text-white bg-red-600 hover:bg-red-700 font-medium rounded-lg text-sm px-4 py-2 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}