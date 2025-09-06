# kb_search.py
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import json
import os

OUT_DIR = "kb_index"
EMB_MODEL_NAME = "all-MiniLM-L6-v2"

# Load KB artifacts
embeddings = np.load(os.path.join(OUT_DIR, "embeddings.npy"))
with open(os.path.join(OUT_DIR, "docs.json"), "r", encoding="utf-8") as f:
    kb_docs = json.load(f)

model = SentenceTransformer(EMB_MODEL_NAME)

def search_kb(query, top_k=3):
    """
    Return top_k most relevant KB chunks for the query
    """
    query_emb = model.encode([query], convert_to_numpy=True)
    scores = cosine_similarity(query_emb, embeddings)[0]
    top_indices = scores.argsort()[-top_k:][::-1]

    results = []
    for idx in top_indices:
        results.append({
            "text": kb_docs["texts"][idx],
            "source": kb_docs["meta"][idx]["source"],
            "score": float(scores[idx])
        })
    return results
