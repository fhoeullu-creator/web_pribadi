import os
import smtplib
from email.message import EmailMessage
from flask import Flask, request, jsonify, send_from_directory

app = Flask(__name__, static_folder='.')

# ==========================================
# EMAIL SENDER & RECEIVER CONFIGURATION
# ==========================================
EMAIL_KAMU = os.environ.get("EMAIL_KAMU", "fhoeullu@gmail.com")
APP_PASSWORD = os.environ.get("APP_PASSWORD", "")


@app.route('/')
def index():
    return send_from_directory('.', 'index.html')


@app.route('/<path:path>')
def static_files(path):
    return send_from_directory('.', path)


@app.route('/send-email', methods=['POST'])
def send_email():
    data = request.get_json() or {}
    nama = data.get('name', '').strip()
    email_pengunjung = data.get('email', '').strip()
    pesan = data.get('message', '').strip()

    if not nama or not email_pengunjung or not pesan:
        return jsonify({'status': 'error', 'message': 'All fields are required.'}), 400

    isi_email = (
        f"You received a new message from your personal website:\n\n"
        f"Name    : {nama}\n"
        f"Email   : {email_pengunjung}\n"
        f"----------------------------------------\n"
        f"Message:\n{pesan}\n"
    )

    if EMAIL_KAMU and APP_PASSWORD:
        try:
            msg = EmailMessage()
            msg['Subject'] = f"New Personal Web Message from {nama}"
            msg['From'] = EMAIL_KAMU
            msg['To'] = EMAIL_KAMU
            msg['Reply-To'] = email_pengunjung
            msg.set_content(isi_email)

            with smtplib.SMTP('smtp.gmail.com', 587, timeout=15) as smtp:
                smtp.ehlo()
                smtp.starttls()
                smtp.ehlo()
                smtp.login(EMAIL_KAMU, APP_PASSWORD)
                smtp.send_message(msg)

            return jsonify({'status': 'success', 'message': 'Email sent successfully.'}), 200
        except Exception as e:
            print("Error sending email:", e)

    try:
        with open('pesan_masuk.txt', 'a', encoding='utf-8') as f:
            f.write("=== PESAN BARU ===\n" + isi_email + "\n")
        return jsonify({'status': 'success', 'message': 'Message saved to backup log.'}), 200
    except Exception as e:
        print("Error saving fallback message:", e)
        return jsonify({'status': 'error', 'message': 'Failed to process message.'}), 500


if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    debug_mode = os.environ.get("FLASK_DEBUG", "1") == "1"
    app.run(host='0.0.0.0', port=port, debug=debug_mode)