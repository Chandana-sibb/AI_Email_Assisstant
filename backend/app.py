# app.py
import logging,os,glob
import google.generativeai as genai
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.feature_extraction.text import TfidfVectorizer
from flask import Flask, jsonify, request
from flask_cors import CORS
from db import Base, engine, SessionLocal
from models import Email
from fetcher import fetch_emails
from info_extractor import extract_info
from datetime import datetime
from auto_send import send_urgent_emails
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM, pipeline
import torch
from email.utils import parsedate_tz, mktime_tz
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from mailer import send_email

# ---------------------------
# Logging configuration
# ---------------------------
LOG_FILE = "app.log"
logging.basicConfig(
    filename=LOG_FILE,
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S"
)
console_handler = logging.StreamHandler()
console_handler.setLevel(logging.INFO)
formatter = logging.Formatter("%(asctime)s [%(levelname)s] %(message)s")
console_handler.setFormatter(formatter)
logging.getLogger().addHandler(console_handler)

app = Flask(__name__)
CORS(app)
Base.metadata.create_all(bind=engine)




# ---------------------------
# Helper Functions
# ---------------------------
def analyze_email(body: str):
    sentiment = "Neutral"
    if any(word in body.lower() for word in ["not working", "issue", "problem", "cannot"]):
        sentiment = "Negative"
    elif any(word in body.lower() for word in ["thank you", "great", "good"]):
        sentiment = "Positive"

    urgent_keywords = ["immediately", "critical", "cannot access", "asap", "urgent"]
    priority = "Not urgent"
    priority_score = 1
    if any(word in body.lower() for word in urgent_keywords):
        priority = "Urgent"
        priority_score = 2

    return sentiment, priority, priority_score


# Configure Gemini API
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# Function to load documents from kb_docs folder
def load_kb_docs(folder_path="kb_docs"):
    docs = []
    for filepath in glob.glob(os.path.join(folder_path, "*.txt")):
        with open(filepath, "r", encoding="utf-8") as f:
            docs.append(f.read())
    return docs

kb_docs = load_kb_docs()

# Function to get most relevant KB documents
def get_relevant_docs(query, docs, top_k=2):
    vectorizer = TfidfVectorizer()
    vectors = vectorizer.fit_transform([query] + docs)
    similarity = cosine_similarity(vectors[0:1], vectors[1:]).flatten()
    top_indices = similarity.argsort()[-top_k:][::-1]
    return [docs[i] for i in top_indices]

# Gemini Model
model = genai.GenerativeModel(model_name="gemini-2.5-flash")

# Function to generate reply
def generate_reply(subject, body, sentiment,top_k=1):
    query = f"{subject} {body}"
    context = "\n".join(get_relevant_docs(query, kb_docs))

    prompt = (
        "You are a professional support assistant.\n"
        f"Knowledge Base:\n{context}\n\n"
        f"Email Subject: {subject}\n"
        f"Email Body: {body}\n"
        f"Sentiment: {sentiment}\n"
        "Write a clear, polite, empathetic response. If urgent, acknowledge urgency and provide immediate help. "
        "Do not repeat the original email verbatim."
    )

    response = model.generate_content(prompt)
    return response.text.strip()




# ---------------------------
# Routes
# ---------------------------
@app.get("/")
def read_root():
    
    return {"message": "AI Email Assistant is running!"}


@app.route("/fetch", methods=["GET"])
def fetch_and_store():
    db = SessionLocal()
    try:
        emails_data = fetch_emails()
        
        results = []

        for e in emails_data:
            date_tuple = parsedate_tz(e["date"])
            date_received_obj = datetime.fromtimestamp(mktime_tz(date_tuple)) if date_tuple else datetime.now()

            # Prevent duplicates
            exists = db.query(Email).filter(
                Email.sender == e["sender"],
                Email.subject == e["subject"],
                Email.body == e["body"],
                Email.created_at == date_received_obj
            ).first()
            if exists:
                
                continue

            sentiment, priority, priority_score = analyze_email(e["body"])
            info = extract_info(e["body"])
            draft_reply = generate_reply(e["subject"], e["body"], sentiment, top_k=1)

            email_obj = Email(
                sender=e["sender"],
                subject=e["subject"],
                body=e["body"],
                priority=priority,
                priority_score=priority_score,
                sentiment=sentiment,
                draft_response=draft_reply,
                response=None,
                is_sent=False,
                resolved=False,
                created_at=date_received_obj
            )

            db.add(email_obj)
            db.commit()
            db.refresh(email_obj)

            results.append({
                "id": email_obj.id,
                "sender": email_obj.sender,
                "subject": email_obj.subject,
                "summary": info.get("summary", ""),
                "phones": info.get("phones", []),
                "emails": info.get("emails", []),
                "sentiment": sentiment,
                "priority": priority,
                "date_received": email_obj.created_at.strftime("%Y-%m-%d %H:%M:%S"),
                "draft_response": draft_reply
            })

        send_urgent_emails()
        return jsonify(results)
    except Exception as e:
        logging.error(f"Failed to fetch/store emails: {e}")
        return jsonify({"error": "Failed to fetch/store emails"}), 500
    finally:
        db.close()


@app.route("/emails", methods=["GET"])
def list_emails():
    db = SessionLocal()
    try:
        FILTER_KEYWORDS = ["Support", "Query", "Request", "Help"]
        emails = db.query(Email).order_by(Email.priority_score.desc(), Email.created_at.asc()).all()
        filtered_emails = [e for e in emails if any(k.lower() in e.subject.lower() for k in FILTER_KEYWORDS)]

        return jsonify([{
            "id": e.id,
            "sender": e.sender,
            "subject": e.subject,
            "body": e.body,
            "sentiment": e.sentiment,
            "priority": e.priority,
            "priority_score": e.priority_score,
            "resolved": e.resolved,
            "draft_response": e.draft_response,
            "response": e.response,
            "is_sent": e.is_sent
        } for e in filtered_emails])
    finally:
        db.close()


@app.route("/resolve/<int:email_id>", methods=["POST"])
def resolve_email(email_id):
    db = SessionLocal()
    try:
        email = db.query(Email).filter(Email.id == email_id).first()
        if email:
            email.resolved = True
            db.commit()
            return jsonify({"message": "Email marked resolved"})
        return jsonify({"error": "Email not found"}), 404
    finally:
        db.close()


@app.route("/analytics", methods=["GET"])
def analytics():
    db = SessionLocal()
    try:
        FILTER_KEYWORDS = ["Support", "Query", "Request", "Help"]
        emails = db.query(Email).all()
        filtered = [e for e in emails if any(k.lower() in e.subject.lower() for k in FILTER_KEYWORDS)]

        total = len(filtered)
        resolved = len([e for e in filtered if e.resolved])
        pending = total - resolved
        urgent = len([e for e in filtered if e.priority == "Urgent"])
        sentiments = {
            "positive": len([e for e in filtered if e.sentiment == "Positive"]),
            "neutral": len([e for e in filtered if e.sentiment == "Neutral"]),
            "negative": len([e for e in filtered if e.sentiment == "Negative"])
        }

        return jsonify({"total": total, "resolved": resolved, "pending": pending, "urgent": urgent, "sentiments": sentiments})
    finally:
        db.close()


@app.route("/send_reply/<int:email_id>", methods=["POST"])
def send_reply(email_id):
    db = SessionLocal()
    try:
        data = request.get_json()
        reply_text = data.get("reply")
        if not reply_text:
            return jsonify({"error": "Reply text is required"}), 400

        email = db.query(Email).filter(Email.id == email_id).first()
        if email:
            email.response = reply_text
            email.is_sent = True
            email.resolved = True
            db.commit()
            send_email(email.sender, f"Re: {email.subject}", reply_text)
            return jsonify({"message": "Reply sent successfully"})
        return jsonify({"error": "Email not found"}), 404
    finally:
        db.close()


router = APIRouter()

# PATCH /emails/<id> - update draft response
@app.route("/emails/<int:email_id>", methods=["PATCH"])
def update_email(email_id):
    db = SessionLocal()
    try:
        email = db.query(Email).filter(Email.id == email_id).first()
        if not email:
            return jsonify({"error": "Email not found"}), 404

        data = request.get_json()
        draft_response = data.get("draft_response")
        if draft_response is not None:
            email.draft_response = draft_response
            db.commit()

        return jsonify({"message": "Draft updated successfully"}), 200
    finally:
        db.close()


# POST /emails/<id>/approve - approve & send draft
@app.route("/emails/<int:email_id>/approve", methods=["POST"])
def approve_email(email_id):
    db = SessionLocal()
    try:
        email = db.query(Email).filter(Email.id == email_id).first()
        if not email:
            return jsonify({"error": "Email not found"}), 404

        if email.is_sent:
            return jsonify({"message": "Email already sent"}), 400

        if not email.draft_response:
            return jsonify({"error": "No draft to send"}), 400

        success = send_email(email.sender, f"Re: {email.subject}", email.draft_response)
        if success:
            email.response = email.draft_response
            email.is_sent = True
            db.commit()
            return jsonify({"message": "Email approved and sent!"}), 200
        else:
            return jsonify({"error": "Failed to send email"}), 500
    finally:
        db.close()




if __name__ == "__main__":
    logging.info("Starting AI Email Assistant Flask app")
    app.run(debug=True)
