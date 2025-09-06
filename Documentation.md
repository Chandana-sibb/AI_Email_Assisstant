# &nbsp;                            **AI Email Assisstant**                                                                                                                                                                 



### **Architecture:**



##### Frontend-

* React.js – UI framework
* Tailwind CSS – Styling \& layout
* Recharts – Charts \& analytics visualization
* Lucide React – Icons



##### Backend-

* Flask – REST API server
* FastAPI – API routing
* Flask-CORS – Cross-origin requests
* SQLAlchemy – ORM for database interaction
* Gmail API / IMAP – Fetch incoming emails



##### Database-

* SQLite  – Store emails, draft responses, and status



##### AI / ML-

* Google Gemini 2.5 Flash – LLM for draft response generation
* Transformers:

&nbsp;     pipeline for sentiment analysis

&nbsp;     AutoTokenizer, AutoModelForSeq2SeqLM for information extraction and context understanding

* scikit-learn (TfidfVectorizer, cosine\_similarity) – Retrieval-Augmented Generation (RAG) for KB similarity



##### Other Libraries-

* logging – Application logging
* datetime / email.utils – Email timestamp handling
* os, glob – Knowledge base document loading
* torch – GPU support for AI pipelines



##### Knowledge Base-

* Text files (.txt) – Contextual responses for RAG





**Approach:**

1. The AI Email Assistant is designed to intelligently manage incoming support emails end-to-end. 
2. It first retrieves emails from the user’s inbox and filters them based on subjects containing keywords like “Support,” “Query,” “Request,” and “Help,” while ensuring no duplicates are stored in the database. 
3. Each email is analyzed for sentiment (positive, negative, neutral) and priority (urgent or not), with urgent emails automatically highlighted and processed first.
4. Using Google Gemini 2.5 Flash combined with a knowledge base (RAG + prompt engineering), the assistant generates context-aware, professional, and empathetic draft replies. 
5. Urgent emails can be auto-responded, while non-urgent emails remain as drafts for review or editing.
6. Additionally, key information such as contact details, requests, and sentiment indicators are extracted to provide actionable insights.
7. The dashboard presents all filtered emails, AI-generated drafts, and analytics including email counts, resolution status, sentiment distribution, and priority trends, enabling users to quickly act on critical emails and improve response efficiency.



