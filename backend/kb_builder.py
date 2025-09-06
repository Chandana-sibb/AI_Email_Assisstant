# kb_builder.py
import os, json, numpy as np
from sentence_transformers import SentenceTransformer
from kb_chunker import load_and_chunk

KB_FOLDER = "kb_docs"
OUT_DIR = "kb_index"
EMB_MODEL_NAME = "all-MiniLM-L6-v2"  # small & fast

def build_kb(kb_folder=KB_FOLDER, out_dir=OUT_DIR, model_name=EMB_MODEL_NAME):
    os.makedirs(out_dir, exist_ok=True)
    docs = load_and_chunk(kb_folder, chunk_size=200, overlap=40)  # tune sizes
    texts = [d["text"] for d in docs]
    ids = [d["id"] for d in docs]
    meta = [{"id": d["id"], "source": d["source"]} for d in docs]

    print(f"Building embeddings for {len(texts)} chunks...")
    model = SentenceTransformer(model_name)
    embeddings = model.encode(texts, show_progress_bar=True, convert_to_numpy=True)

    # save artifacts
    np.save(os.path.join(out_dir, "embeddings.npy"), embeddings)
    with open(os.path.join(out_dir, "docs.json"), "w", encoding="utf-8") as f:
        json.dump({"ids": ids, "texts": texts, "meta": meta}, f, ensure_ascii=False, indent=2)

    print("KB built and saved to", out_dir)

if __name__ == "__main__":
    build_kb()


