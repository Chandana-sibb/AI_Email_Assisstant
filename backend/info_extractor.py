

# info_extractor.py
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

summ_model_name = "t5-small"
summ_tokenizer = AutoTokenizer.from_pretrained(summ_model_name)
summ_model = AutoModelForSeq2SeqLM.from_pretrained(summ_model_name)

def extract_info(text):
    """
    Returns summary, extracted emails & phone numbers.
    """
    # Summarize email
    prompt = f"summarize: {text}"
    inputs = summ_tokenizer(prompt, return_tensors="pt", truncation=True, max_length=512)
    outputs = summ_model.generate(**inputs, max_length=100)
    summary = summ_tokenizer.decode(outputs[0], skip_special_tokens=True)

    # Extract emails & phones
    import re
    emails = re.findall(r"\b[\w\.-]+@[\w\.-]+\.\w{2,4}\b", text)
    phones = re.findall(r"\b\d{10}\b", text)

    return {"summary": summary, "emails": emails, "phones": phones}