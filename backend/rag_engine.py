# rag_engine.py
import os, json, numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.neighbors import NearestNeighbors

KB_INDEX_DIR = "kb_index"
EMB_MODEL_NAME = "all-MiniLM-L6-v2"

class RAGEngine:
    def __init__(self, index_dir=KB_INDEX_DIR, model_name=EMB_MODEL_NAME):
        self.index_dir = index_dir
        # load docs
        with open(os.path.join(index_dir, "docs.json"), "r", encoding="utf-8") as f:
            docs = json.load(f)
        self.ids = docs["ids"]
        self.texts = docs["texts"]
        self.meta = docs["meta"]

        # load embeddings
        self.embeddings = np.load(os.path.join(index_dir, "embeddings.npy"))

        # build / fit nearest neighbors (cosine)
        self.nn = NearestNeighbors(n_neighbors=5, metric="cosine")
        self.nn.fit(self.embeddings)

        # embedder
        self.model = SentenceTransformer(model_name)

    def retrieve(self, query, top_k=3):
        q_emb = self.model.encode([query], convert_to_numpy=True)
        distances, indices = self.nn.kneighbors(q_emb, n_neighbors=top_k)
        results = []
        for dist, idx in zip(distances[0], indices[0]):
            results.append({
                "id": self.ids[int(idx)],
                "text": self.texts[int(idx)],
                "meta": self.meta[int(idx)],
                "score": float(1 - dist)  # cosine similarity approx
            })
        return results

# create a global instance for app import
rag = RAGEngine()
