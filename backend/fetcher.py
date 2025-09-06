
# fetcher.py
import imaplib
import email
from email.header import decode_header
import os
from dotenv import load_dotenv
from datetime import datetime, timedelta

load_dotenv()
EMAIL_ACCOUNT = os.getenv("EMAIL_ACCOUNT")
PASSWORD = os.getenv("EMAIL_PASSWORD")
IMAP_SERVER = "imap.gmail.com"

FILTER_KEYWORDS = ["Support", "Query", "Request", "Help"]

def fetch_emails(limit=50, days_back=1):
    try:
        mail = imaplib.IMAP4_SSL(IMAP_SERVER)
        mail.login(EMAIL_ACCOUNT, PASSWORD)
        mail.select("inbox")

        since_date = (datetime.now() - timedelta(days=days_back)).strftime("%d-%b-%Y")
        status, messages = mail.search(None, f'(SINCE "{since_date}")')
        email_nums = messages[0].split()[-limit:]  

        emails_data = []
        for num in reversed(email_nums):
            status, data = mail.fetch(num, "(RFC822)")
            msg = email.message_from_bytes(data[0][1])

            subject, encoding = decode_header(msg["Subject"])[0]
            if isinstance(subject, bytes):
                subject = subject.decode(encoding or "utf-8")

            if not any(keyword.lower() in subject.lower() for keyword in FILTER_KEYWORDS):
                continue

            sender = msg.get("From")
            date_received = msg.get("Date")
            message_id = msg.get("Message-ID")  # NEW
            body = ""

            if msg.is_multipart():
                for part in msg.walk():
                    content_disposition = str(part.get("Content-Disposition"))
                    if part.get_content_type() == "text/plain" and "attachment" not in content_disposition:
                        body = part.get_payload(decode=True).decode(errors="ignore")
                        break
            else:
                body = msg.get_payload(decode=True).decode(errors="ignore")

            emails_data.append({
                "sender": sender,
                "subject": subject,
                "body": body,
                "date": date_received,
                "message_id": message_id  # NEW
            })

        mail.logout()
        return emails_data

    except imaplib.IMAP4.error as e:
        print(f"IMAP login failed: {e}")
        return []
    except Exception as e:
        print(f"Error fetching emails: {e}")
        return []