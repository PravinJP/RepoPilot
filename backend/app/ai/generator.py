from groq import Groq
from app.core.config import settings

client = Groq(api_key=settings.groq_api_key)

def generate_answer(question: str, chunks: list[dict]) -> str:
    
    context_parts = []
    for chunk in chunks:
        header = f"--- File: {chunk['file_path']} (Lines {chunk['line_start']}-{chunk['line_end']}) ---"
        context_parts.append(f"{header}\n{chunk['content']}\n")
    
    context_str = "\n".join(context_parts)

    
    system_prompt = """You are an expert AI software engineer.
Your task is to answer the user's question using ONLY the provided code snippets.
If the code does not contain the answer, say "I cannot answer this based on the provided code."
Whenever you make a statement, you MUST cite the file and line number using the format [file_path:line_start-line_end]."""

    
    user_prompt = f"""Here are the code snippets from the repository:
{context_str}

Question: {question}
"""

    
    response = client.chat.completions.create(
        model="openai/gpt-oss-20b", 
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        temperature=0.1, 
    )

    return response.choices[0].message.content