# auto_send.py
from db import SessionLocal
from models import Email
from mailer import send_email

def send_urgent_emails():
    db = SessionLocal()
    try:
        urgent_emails = db.query(Email).filter(
            Email.priority == "Urgent",
            Email.resolved == False,
            Email.is_sent == False
        ).all()

        for e in urgent_emails:
            if not e.draft_response:
                print(f"No draft response for urgent email ID {e.id}")
                continue

            success = send_email(
                e.sender,
                f"Re: {e.subject}",
                e.draft_response
            )

            if success:
                e.response = e.draft_response  # Save final response
                e.is_sent = True
                e.resolved = True
                db.commit()
                print(f"Urgent email ID {e.id} sent automatically")
            else:
                print(f"Failed to send urgent email ID {e.id}")
    except Exception as ex:
        print("Error sending urgent emails:", ex)
    finally:
        db.close()

