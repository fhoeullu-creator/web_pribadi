import logging
import os
from datetime import datetime
from flask import Flask, flash, redirect, render_template, request, url_for

app = Flask(__name__)

# Secret key sebaiknya diambil dari Environment Variable di Render
app.secret_key = os.environ.get("SECRET_KEY", "ganti-dengan-secret-key-lokal-anda")

# Konfigurasi logging agar mudah dipantau di log Render
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@app.route("/")
def index():
    """Halaman utama web pribadi."""
    return render_template("index.html")


@app.route("/kontak", methods=["GET", "POST"])
def kontak():
    """Contoh route form kontak/pesan."""
    if request.method == "POST":
        nama = request.form.get("nama", "").strip()
        email = request.form.get("email", "").strip()
        pesan = request.form.get("pesan", "").strip()

        if not nama or not email or not pesan:
            flash("Semua kolom wajib diisi.", "error")
            return redirect(url_for("kontak"))

        waktu = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")

        # Catat ke log server (tampil di Logs Render)
        logger.info("Pesan baru | %s | Nama: %s | Email: %s | Pesan: %s", waktu, nama, email, pesan)

        # Catatan: di Render, penulisan file lokal (seperti pesan_masuk.txt) bersifat sementara
        # dan bisa hilang saat instance restart atau di-deploy ulang.
        try:
            with open("pesan_masuk.txt", "a", encoding="utf-8") as f:
                f.write(f"[{waktu}] {nama} <{email}>: {pesan}\n")
        except OSError as exc:
            logger.warning("Gagal menulis ke pesan_masuk.txt: %s", exc)

        flash("Pesan berhasil dikirim. Terima kasih!", "success")
        return redirect(url_for("kontak"))

    return render_template("index.html")


@app.errorhandler(404)
def page_not_found(error):
    return render_template("index.html"), 404


@app.errorhandler(500)
def internal_server_error(error):
    logger.error("Terjadi kesalahan server: %s", error)
    return "Terjadi kesalahan pada server.", 500


if __name__ == "__main__":
    # Dipakai saat menjalankan langsung dengan `python app.py`
    # Di Render, Gunicorn akan menjalankan `gunicorn app:app` secara langsung
    debug_mode = os.environ.get("FLASK_DEBUG", "False").lower() == "true"
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=debug_mode)