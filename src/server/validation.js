export class InputError extends Error {
  constructor(message) { super(message); this.name = "InputError"; }
}

const cleanString = (value, label, max, { required = true } = {}) => {
  if (value == null && !required) return null;
  if (typeof value !== "string") throw new InputError(`${label} tidak valid`);
  const result = value.trim();
  if ((!result && required) || result.length > max) throw new InputError(`${label} tidak valid`);
  return result || null;
};

export function positiveId(value, label = "ID") {
  const id = String(value ?? "");
  if (!/^[1-9]\d{0,17}$/.test(id)) throw new InputError(`${label} tidak valid`);
  return id;
}

export function pagination(input = {}) {
  const page = Number(input.page ?? 1);
  const pageSize = Number(input.pageSize ?? 10);
  if (!Number.isSafeInteger(page) || page < 1 || page > 1_000_000) throw new InputError("Halaman tidak valid");
  if (![10, 25, 50, 100].includes(pageSize)) throw new InputError("Ukuran halaman tidak valid");
  return { page, pageSize, offset: (page - 1) * pageSize };
}

export function searchText(value) {
  return value == null || value === "" ? "" : cleanString(value, "Pencarian", 120, { required: false }) || "";
}

export function bookInput(value = {}) {
  const stockTotal = Number(value.stockTotal);
  const stockDamaged = countField(value.damaged ?? value.stockDamaged, "Jumlah buku rusak");
  const stockLost = countField(value.lost ?? value.stockLost, "Jumlah buku hilang");
  const publicationYear = value.publicationYear == null || value.publicationYear === "" ? null : Number(value.publicationYear);
  if (value.stockAvailable !== undefined || !Number.isSafeInteger(stockTotal) || stockTotal < 0) throw new InputError("Jumlah stok tidak valid");
  if (stockDamaged + stockLost > stockTotal) throw new InputError("Buku rusak dan hilang tidak boleh melebihi jumlah stok");
  if (publicationYear !== null && (!Number.isInteger(publicationYear) || publicationYear < 0 || publicationYear > new Date().getFullYear() + 1)) throw new InputError("Tahun terbit tidak valid");
  return {
    category_id: positiveId(value.categoryId, "Kategori"),
    isbn: cleanString(value.isbn, "ISBN", 20, { required: false }),
    title: cleanString(value.title, "Judul", 255),
    author: cleanString(value.author, "Penulis", 180),
    publisher: cleanString(value.publisher, "Penerbit", 180, { required: false }),
    publication_year: publicationYear,
    stock_total: stockTotal,
    stock_damaged: stockDamaged,
    stock_lost: stockLost,
  };
}

function countField(value, label) {
  if (value == null || value === "") return 0;
  const amount = Number(value);
  if (!Number.isSafeInteger(amount) || amount < 0) throw new InputError(`${label} tidak valid`);
  return amount;
}

// Keeps copies that are currently borrowed out of the recalculated availability.
export function availableAfterStockEdit(previous, next) {
  const total = Number(previous?.total), available = Number(previous?.available);
  const damaged = Number(previous?.damaged ?? 0), lost = Number(previous?.lost ?? 0);
  const nextTotal = Number(next?.total), nextDamaged = Number(next?.damaged ?? 0), nextLost = Number(next?.lost ?? 0);
  if (![total, available, damaged, lost, nextTotal, nextDamaged, nextLost].every(Number.isSafeInteger) || [total, available, damaged, lost, nextTotal, nextDamaged, nextLost].some((value) => value < 0)) throw new InputError("Jumlah stok tidak valid");
  const borrowed = total - available - damaged - lost;
  if (borrowed < 0) throw new InputError("Jumlah stok tidak valid");
  const nextAvailable = nextTotal - borrowed - nextDamaged - nextLost;
  if (nextAvailable < 0) throw new InputError("Jumlah stok lebih kecil dari buku yang sedang dipinjam");
  return nextAvailable;
}

export function categoryInput(value = {}) {
  const isActive = parseActive(value.isActive, "Status kategori");
  return { name: cleanString(value.name, "Nama kategori", 120), description: cleanString(value.description, "Deskripsi", 4000, { required: false }), ...(isActive !== undefined ? { is_active: isActive } : {}) };
}

export function studentInput(value = {}) {
  const isActive = parseActive(value.isActive, "Status siswa");
  const email = cleanString(value.email, "Email", 254, { required: false });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new InputError("Email tidak valid");
  return { student_number: cleanString(value.studentNumber, "NIS", 40), name: cleanString(value.name, "Nama", 180), class_name: cleanString(value.className, "Kelas", 80, { required: false }), email, phone: cleanString(value.phone, "Telepon", 32, { required: false }), ...(isActive !== undefined ? { is_active: isActive } : {}) };
}

function parseActive(value, label) {
  if (value === undefined) return undefined;
  if (value === true || value === "true") return true;
  if (value === false || value === "false") return false;
  throw new InputError(`${label} tidak valid`);
}

export function formObject(formData) {
  return Object.fromEntries(formData.entries());
}

export function bulkDeleteInput({ confirmation, ids, label = "Data" }) {
  if (String(confirmation || "").trim() !== "HAPUS") throw new InputError("Ketik 'HAPUS' secara tepat untuk konfirmasi penghapusan");
  const rawIds = Array.isArray(ids) ? ids : [ids].filter(Boolean);
  if (!rawIds.length) throw new InputError(`Pilih setidaknya satu ${label.toLowerCase()} untuk dihapus`);
  if (rawIds.length > 100) throw new InputError(`Maksimal 100 ${label.toLowerCase()} dapat dihapus sekaligus`);
  return Array.from(new Set(rawIds.map((id) => positiveId(id, `ID ${label}`))));
}

export function studentBulkDeleteInput({ confirmation, ids }) {
  return bulkDeleteInput({ confirmation, ids, label: "Siswa" });
}

export function bookBulkDeleteInput({ confirmation, ids }) {
  return bulkDeleteInput({ confirmation, ids, label: "Buku" });
}

export function categoryBulkDeleteInput({ confirmation, ids }) {
  return bulkDeleteInput({ confirmation, ids, label: "Kategori" });
}


