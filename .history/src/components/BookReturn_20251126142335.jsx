import React, { useState } from "react";

const DAILY_FINE = 7500;

export default function BookReturn({ ticket, onBackToBorrow = () => {} }) {
  const [actualReturnDate, setActualReturnDate] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  if (!ticket) {
    return (
      <div className="container" style={{ fontFamily: "'Poppins', sans-serif" }}>
        {/* Import Font Poppins agar mirip gambar */}
        <style>
          {`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');`}
        </style>

        <h1 className="title">🔄 Pengembalian Buku</h1>
        <p className="subtitle">
          Belum ada data peminjaman aktif. Mulai dari halaman peminjaman untuk
          menghitung denda pengembalian.
        </p>
        <div className="card">
          <div className="info-box" style={{ backgroundColor: "#EFEBE9", color: "#4E342E", padding: "15px", borderRadius: "8px" }}>
            Tekan tombol di bawah untuk kembali ke halaman peminjaman buku.
          </div>
          <button 
            className="btn btn-primary btn-block" 
            onClick={onBackToBorrow}
            style={{ 
                marginTop: "15px", 
                backgroundColor: "#8D6E63", // Warm Brown
                borderColor: "#8D6E63", 
                color: "#fff",
                fontFamily: "'Poppins', sans-serif" // Pastikan tombol juga pakai font baru
            }}
          >
            Ke Halaman Peminjaman
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    setResult(null);

    if (!actualReturnDate) {
      setError("Tanggal pengembalian aktual wajib diisi.");
      return;
    }

    const scheduled = new Date(ticket.plannedReturnDate);
    const actual = new Date(actualReturnDate);

    if (actual < scheduled) {
      setResult({
        fine: 0,
        lateDays: 0,
        actualReturnDate,
      });
      return;
    }

    const diffTime = actual - scheduled;
    const lateDays = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    const fine = lateDays * DAILY_FINE;

    setResult({
      fine,
      lateDays,
      actualReturnDate,
    });
  };

  return (
    <div className="container" style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* Import Font Poppins agar mirip gambar */}
      <style>
        {`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');`}
      </style>

      <h1 className="title">🔄 Pengembalian Buku</h1>
      <p className="subtitle">
        Verifikasi pengembalian dan lihat estimasi denda secara otomatis.
      </p>

      <div className="card">
        <h2 style={{ color: "#556B2F" }}>Detail Peminjaman</h2>
        
        {/* Info Box dengan warna Beige & Text Dark Coffee */}
        <div className="info-box" style={{ backgroundColor: "#EFEBE9", color: "#4E342E", padding: "15px", borderRadius: "8px", border: "1px solid #D7CCC8" }}>
          <p>Nama Peminjam: <strong>{ticket.borrowerName}</strong></p>
          <p>Email: <strong>{ticket.userEmail}</strong></p>
          <p>Buku: <strong>{ticket.bookTitle}</strong></p>
          <p>Tanggal Pinjam: <strong>{ticket.borrowDate}</strong></p>
          <p>Tanggal Pengembalian Terjadwal: <strong>{ticket.plannedReturnDate}</strong></p>
          {ticket.notes && (
            <p>Catatan: <strong>{ticket.notes}</strong></p>
          )}
        </div>

        <form onSubmit={handleSubmit} style={{ marginTop: "20px" }}>
          <div className="form-group">
            <label>Tanggal Pengembalian Aktual</label>
            <input
              type="date"
              value={actualReturnDate}
              onChange={(e) => setActualReturnDate(e.target.value)}
              required
              style={{ fontFamily: "'Poppins', sans-serif" }} // Input juga mengikuti font
            />
          </div>

          {error && (
            <div 
                className="alert alert-danger" 
                style={{ backgroundColor: "#D7CCC8", color: "#4E342E", borderColor: "#8D6E63" }} // Custom Earthtone Alert
            >
                {error}
            </div>
          )}

          <button 
            type="submit" 
            className="submit-btn"
            style={{ backgroundColor: "#8D6E63", color: "white", border: "none", fontFamily: "'Poppins', sans-serif" }} // Warm Brown Button + Font
          >
            Proses Pengembalian
          </button>
        </form>

        {result && (
          <div className="result mt-2" style={{ backgroundColor: "#F1F8E9", color: "#33691E", padding: "15px", borderRadius: "8px", border: "1px solid #C5E1A5" }}>
            <p>
              Nama Peminjam: <strong>{ticket.borrowerName}</strong>
            </p>
            <p>
              Tanggal Pengembalian Terjadwal:{" "}
              <strong>{ticket.plannedReturnDate}</strong>
            </p>
            <p>
              Tanggal Pengembalian Aktual:{" "}
              <strong>{result.actualReturnDate}</strong>
            </p>
            <p>
              Keterlambatan: <strong>{result.lateDays} hari</strong>
            </p>
            <p>
              Estimasi Denda:{" "}
              <strong style={{ fontSize: "1.2em", color: "#BF360C" }}>Rp {result.fine.toLocaleString("id-ID")}</strong>
            </p>
            {result.lateDays === 0 && (
              <p className="mt-1" style={{ color: "#556B2F", fontWeight: "bold" }}>👍 Terima kasih, tidak ada denda karena pengembalian tepat waktu.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}