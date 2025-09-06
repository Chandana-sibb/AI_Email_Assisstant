# kb_chunker.py
import os

def chunk_text(words, chunk_size=200, overlap=40):
    """Chunk a list of words into overlapping segments."""
    chunks = []
    for i in range(0, len(words), chunk_size - overlap):
        chunk = " ".join(words[i:i + chunk_size])
        if chunk.strip():
            chunks.append(chunk)
    return chunks

def load_and_chunk(folder, chunk_size=200, overlap=40):
    """Load all text files from folder and chunk them."""
    docs = []
    for fname in os.listdir(folder):
        path = os.path.join(folder, fname)
        if os.path.isfile(path) and fname.endswith((".txt", ".md")):
            with open(path, "r", encoding="utf-8") as f:
                text = f.read()
            words = text.split()
            chunks = chunk_text(words, chunk_size=chunk_size, overlap=overlap)
            for idx, chunk in enumerate(chunks):
                docs.append({"id": f"{fname}_{idx}", "text": chunk, "source": fname})
    return docs
