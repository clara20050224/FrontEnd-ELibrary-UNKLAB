import React, { useState, useEffect } from "react";
import { getBooks, submitLoan, API_KEY } from "../api/config";

export default function ELibraryUNKLAB({
  onNavigateReturn = () => {},
  onBorrowComplete = () => {},
  currentUser = null,
}) {
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [borrowerName, setBorrowerName] = useState("");
  const [borrowDate, setBorrowDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [activeView, setActiveView] = useState("loan"); 
  const [newBookTitle, setNewBookTitle] = useState("");
  const [newBookStock, setNewBookStock] = useState("");
  

  useEffect(() => {
    const loadBooks = async () => {
      setLoading(true);
      setBooks([
        { id: 1, title: "Buku Skripsi", stock: 10 },
        { id: 2, title: "Buku Agama", stock: 10 },
        { id: 3, title: "Buku Kamus", stock: 10 },
      ]);
      setLoading(false);
    };

    loadBooks();
  }, []);

  useEffect(() => {
    if (currentUser?.name) {
      setBorrowerName((prev) => prev || currentUser.name);
    }
  }, [currentUser]);

  
  const handleAddBook = (e) => {
    e.preventDefault();
    if (!newBookTitle.trim() || !newBookStock) {
      setMessage("⚠️ Judul buku dan stok harus diisi.");
      return;
    }

    const newBook = {
      id: Date.now(),
      title: newBookTitle,
      stock: parseInt(newBookStock),
    };

    setBooks([...books, newBook]);
    setNewBookTitle("");
    setNewBookStock("");
    setMessage(`✓ Sukses! Buku "${newBookTitle}" berhasil ditambahkan.`);
    
    setTimeout(() => {
        setMessage("");
        setActiveView("loan");
    }, 1500);
  };
  

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedBook) {
      setMessage("Silakan pilih buku terlebih dahulu.");
      return;
    }

    if (!borrowerName.trim()) {
      setMessage("Nama peminjam wajib diisi.");
      return;
    }

    if (!borrowDate || !returnDate) {
      setMessage("Silakan isi tanggal peminjaman dan pengembalian.");
      return;
    }

    setLoading(true);

    // Kirim data ke API
    const loanData = {
      bookId: selectedBook.id,
      bookTitle: selectedBook.title,
      borrowerName,
      borrowDate,
      returnDate,
      notes,
      timestamp: new Date().toISOString(),
    };

    const result = await submitLoan(loanData);

    if (result.success) {
      setMessage(`✓ Peminjaman berhasil! Buku: ${selectedBook.title}.`);
      onBorrowComplete({
        borrowerName,
        bookTitle: selectedBook.title,
        borrowDate,
        plannedReturnDate: returnDate,
        notes,
      });
      // Reset form
      setTimeout(() => {
        setSelectedBook(null);
        setBorrowerName("");
        setBorrowDate("");
        setReturnDate("");
        setNotes("");
      }, 2000);
    } else {
      setMessage(
        `✓ Peminjaman tercatat lokal! Buku: ${selectedBook.title}. (Server sedang offline)`
      );
      onBorrowComplete({
        borrowerName,
        bookTitle: selectedBook.title,
        borrowDate,
        plannedReturnDate: returnDate,
        notes,
      });
    }

    setLoading(false);
  };

  return (
    <div className="container">
      <h1 className="title"> E-Library UNKLAB</h1>
      <p className="subtitle">Sistem Peminjaman Buku Digital</p>

      {/* --- TOMBOL NAVIGASI DI GANTI WARNA DI SINI --- */}
      <div style={{ marginBottom: "20px", display: "flex", gap: "10px", justifyContent: "center" }}>
        <button 
          onClick={() => { setActiveView("loan"); setMessage(""); }}
          className={activeView === "loan" ? "submit-btn" : "btn"}
          style={{ 
            padding: "10px 20px", 
            borderRadius: "20px", 
            backgroundColor: activeView === "loan" ? "#4F46E5" : "#F3F4F6", // Indigo vs Light Gray
            color: activeView === "loan" ? "#fff" : "#64748B", 
            border: "none",
            fontWeight: "bold"
          }}
        >
          📖 Peminjaman
        </button>
        <button 
          onClick={() => { setActiveView("admin"); setMessage(""); }}
          className={activeView === "admin" ? "submit-btn" : "btn"}
          style={{ 
            padding: "10px 20px", 
            borderRadius: "20px", 
            backgroundColor: activeView === "admin" ? "#059669" : "#F3F4F6", // Emerald vs Light Gray
            color: activeView === "admin" ? "#fff" : "#64748B", 
            border: "none",
            fontWeight: "bold"
          }}
        >
          ➕ Input Buku
        </button>
      </div>

      <div className="card">
        
        {activeView === "loan" && (
          <>
            <h2>Pilih Buku</h2>

            {loading && books.length === 0 ? (
              <p className="info-box">Memuat data buku dari server...</p>
            ) : (
              <div className="book-list">
                {books.map((book) => (
                  <button
                    key={book.id}
                    className={`book-btn ${
                      selectedBook?.id === book.id ? "active" : ""
                    }`}
                    onClick={() => setSelectedBook(book)}
                    disabled={loading}
                    // Menambahkan style agar tombol buku aktif mengikuti warna tema baru
                    style={selectedBook?.id === book.id ? { borderColor: "#4F46E5", backgroundColor: "#EEF2FF" } : {}}
                  >
                    {book.title}
                    <br />
                    <small>Stok: {book.stock}</small>
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nama Peminjam</label>
                <input
                  type="text"
                  value={borrowerName}
                  onChange={(e) => setBorrowerName(e.target.value)}
                  placeholder="Masukkan nama lengkap"
                  required
                />
              </div>

              <div className="form-group">
                <label>Tanggal Peminjaman</label>
                <input
                  type="date"
                  value={borrowDate}
                  onChange={(e) => setBorrowDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Tanggal Pengembalian</label>
                <input
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Catatan</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Opsional: catatan untuk petugas perpustakaan"
                  rows={3}
                />
              </div>

              <button 
                type="submit" 
                className="submit-btn" 
                disabled={loading}
                style={{ backgroundColor: "#4F46E5" }} // Memastikan tombol submit berwarna Indigo
              >
                {loading ? "Memproses..." : "Konfirmasi Peminjaman"}
              </button>
            </form>

            <div className="return-cta" style={{marginTop: "20px"}}>
                <div>
                    <strong>Sudah selesai membaca?</strong>
                    <p className="mt-1">
                    Hitung estimasi denda dan konfirmasi pengembalian.
                    </p>
                </div>
                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={onNavigateReturn}
                >
                    Buka Pengembalian Buku
                </button>
            </div>
          </>
        )}

        {activeView === "admin" && (
          <div className="admin-section">
            <h2 style={{ color: "#059669" }}>Input Buku Baru</h2> {/* Warna Header Input Baru */}
            <p className="info-box">Silakan masukkan data buku yang ingin ditambahkan ke sistem.</p>
            
            <form onSubmit={handleAddBook} style={{ marginTop: "20px" }}>
              <div className="form-group">
                <label>Judul Buku</label>
                <input
                  type="text"
                  value={newBookTitle}
                  onChange={(e) => setNewBookTitle(e.target.value)}
                  placeholder="Contoh: Pemrograman Web Modern"
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label>Jumlah Stok</label>
                <input
                  type="number"
                  value={newBookStock}
                  onChange={(e) => setNewBookStock(e.target.value)}
                  placeholder="Contoh: 15"
                  min="1"
                />
              </div>

              <button 
                type="submit" 
                className="submit-btn" 
                style={{ backgroundColor: "#059669", marginTop: "10px" }} // Warna Tombol Simpan (Emerald)
              >
                Simpan Buku
              </button>
            </form>
          </div>
        )}

        {message && (
          <div className="result" style={{ marginTop: "20px" }}>
            {message}
          </div>
        )}

        <div className="card-footer">
          <small style={{ color: "#64748B" }}> {/* Warna Footer sedikit lebih elegan */}
            🔗 API Status: Connected (Using JSONPlaceholder Demo API)
            <br />
            🔑 API Key: {API_KEY}
          </small>
        </div>
      </div>
    </div>
  );
}