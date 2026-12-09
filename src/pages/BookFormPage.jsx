import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";

// Sama dengan aturan cover di StoreBookRequest Laravel: jpg, jpeg, png, maks 2 MB
const ACCEPTED_FILES = ".jpg,.jpeg,.png";
const MAX_FILE_SIZE = 2 * 1024 * 1024;

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    judul: "",
    penulis: "",
    penerbit: "",
    tahun_terbit: "",
    stok: "",
  });
  const [cover, setCover] = useState(null);
  const [preview, setPreview] = useState("");
  const [currentCoverUrl, setCurrentCoverUrl] = useState("");
  const [currentCoverName, setCurrentCoverName] = useState("");
  const [removeCover, setRemoveCover] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Mode edit: ambil data buku terlebih dahulu
  useEffect(() => {
    if (!isEdit) return;

    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setForm({
          judul: data.judul,
          penulis: data.penulis,
          penerbit: data.penerbit,
          tahun_terbit: data.tahun_terbit,
          stok: data.stok,
        });
        setCurrentCoverUrl(data.cover_url || "");
        setCurrentCoverName(data.cover_name || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [id, isEdit]);

  // Membuat pratinjau dari file yang dipilih, lalu dibersihkan saat berganti
  useEffect(() => {
    if (!cover) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(cover);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [cover]);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function handleFileChange(event) {
    const selected = event.target.files[0] || null;

    // Pemeriksaan ukuran di frontend, validasi akhir tetap oleh Laravel
    if (selected && selected.size > MAX_FILE_SIZE) {
      setError("Ukuran sampul maksimal 2 MB.");
      event.target.value = "";
      setCover(null);
      return;
    }

    setError("");
    setCover(selected);
    if (selected) setRemoveCover(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    // Dikirim sebagai multipart/form-data agar dapat membawa file
    const formData = new FormData();
    formData.append("judul", form.judul);
    formData.append("penulis", form.penulis);
    formData.append("penerbit", form.penerbit);
    formData.append("tahun_terbit", form.tahun_terbit);
    formData.append("stok", form.stok);
    if (cover) formData.append("cover", cover);

    if (isEdit) {
      // Method spoofing: PHP hanya membaca file pada request POST
      formData.append("_method", "PATCH");
      if (!cover && removeCover) formData.append("remove_cover", "1");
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

  const inputClass =
    "bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white";
  const labelClass =
    "block mb-2 text-sm font-medium text-gray-900 dark:text-white";

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400">Memuat form...</p>
      </div>
    );
  }

  return (
    <section className="max-w-2xl mx-auto my-6 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-xs dark:bg-gray-800 dark:border-gray-700">
      <div className="mb-6">
        <Link
          to={isEdit ? `/books/${id}` : "/"}
          className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
        >
          ← Batal & Kembali
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          {isEdit ? "Edit Buku" : "Tambah Buku Baru"}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {isEdit
            ? "Perbarui data dan sampul buku."
            : "Tambahkan buku baru ke koleksi SiPustaka."}
        </p>
      </div>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400 border border-red-200">
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="judul" className={labelClass}>
            Judul Buku
          </label>
          <input
            id="judul"
            name="judul"
            value={form.judul}
            onChange={handleChange}
            maxLength={200}
            className={inputClass}
            placeholder="Misal: Laskar Pelangi"
            required
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="penulis" className={labelClass}>
              Penulis
            </label>
            <input
              id="penulis"
              name="penulis"
              value={form.penulis}
              onChange={handleChange}
              maxLength={150}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="penerbit" className={labelClass}>
              Penerbit
            </label>
            <input
              id="penerbit"
              name="penerbit"
              value={form.penerbit}
              onChange={handleChange}
              maxLength={150}
              className={inputClass}
              required
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="tahun_terbit" className={labelClass}>
              Tahun Terbit
            </label>
            <input
              id="tahun_terbit"
              name="tahun_terbit"
              type="number"
              value={form.tahun_terbit}
              onChange={handleChange}
              className={inputClass}
              placeholder="2020"
              required
            />
          </div>
          <div>
            <label htmlFor="stok" className={labelClass}>
              Stok
            </label>
            <input
              id="stok"
              name="stok"
              type="number"
              min="0"
              value={form.stok}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="cover" className={labelClass}>
            Sampul (opsional, jpg/jpeg/png, maks. 2 MB)
          </label>
          <input
            id="cover"
            name="cover"
            type="file"
            accept={ACCEPTED_FILES}
            onChange={handleFileChange}
            className={inputClass}
          />

          {preview && (
            <div className="mt-3">
              <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">
                Pratinjau sampul baru:
              </p>
              <img
                src={preview}
                alt="Pratinjau sampul"
                className="max-h-56 rounded-lg border border-gray-200 dark:border-gray-700"
              />
            </div>
          )}

          {isEdit && currentCoverUrl && !cover && (
            <div className="mt-3">
              <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">
                Sampul saat ini ({currentCoverName}):
              </p>
              {!removeCover && (
                <img
                  src={currentCoverUrl}
                  alt="Sampul saat ini"
                  className="max-h-56 rounded-lg border border-gray-200 dark:border-gray-700"
                />
              )}
              <label className="mt-3 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                <input
                  type="checkbox"
                  checked={removeCover}
                  onChange={(e) => setRemoveCover(e.target.checked)}
                />
                Hapus sampul saat ini
              </label>
            </div>
          )}
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-3 text-center dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? "Menyimpan..."
              : isEdit
                ? "Simpan Perubahan"
                : "Simpan Buku"}
          </button>
        </div>
      </form>
    </section>
  );
}