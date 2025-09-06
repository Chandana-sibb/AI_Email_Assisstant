
# sentiment_priority.py
from transformers import pipeline

# Sentiment analysis pipeline (free)
sentiment_pipeline = pipeline("sentiment-analysis")

def analyze_email(text):
    """
    Returns: sentiment (Positive/Neutral/Negative), priority (Urgent/Not urgent)
    """
    result = sentiment_pipeline(text)[0]
    label = result["label"].lower()

    if label == "positive":
        sentiment = "Positive"
    elif label == "negative":
        sentiment = "Negative"
    else:
        sentiment = "Neutral"

    # Priority keywords
    urgent_keywords = ["immediately", "urgent", "critical", "cannot access","ASAP","as soon as possible","immediate"]
    priority = "Urgent" if any(k in text.lower() for k in urgent_keywords) else "Not urgent"

    return sentiment, priority