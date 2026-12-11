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

Format your answer using Markdown for readability:
- Use bold text for key terms.
- Use bullet points if listing multiple steps or concepts.
- Use backticks for code symbols (e.g., `main()`).
- Whenever you make a statement, you MUST cite the file and line number using the format [file_path:line_start-line_end]."""

    user_prompt = f"""Here are the code snippets from the repository:
{context_str}

Question: {question}
"""

    
    try:
        response = client.chat.completions.create(
            model="openai/gpt-oss-20b",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.1,
        )
        return response.choices[0].message.content

    except Exception as e:
        error_msg = str(e).lower()
        
        
        if "rate_limit" in error_msg or "429" in error_msg or "quota" in error_msg:
            return "✈️ Captain's orders: The pilot is out of fuel (free-tier limit reached). We're refueling the tanks. Please try your request again in a few minutes!"
        
        
        if "context_length" in error_msg or "too many tokens" in error_msg:
            return "✈️ The cargo hold is too full! These code chunks are too large for the flight. Try a more specific question."
            
        
        return f"✈️ Flight error: The radar is offline. Our engineers are looking into it. (Details: {str(e)})"

