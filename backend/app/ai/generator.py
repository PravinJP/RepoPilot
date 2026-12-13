from groq import Groq
from app.core.config import settings

client = Groq(api_key=settings.groq_api_key)

def generate_answer(question: str, chunks: list[dict]) -> str:
    
    context_parts = []
    for chunk in chunks:
        header = f"--- File: {chunk['file_path']} (Lines {chunk['line_start']}-{chunk['line_end']}) ---"
        context_parts.append(f"{header}\n{chunk['content']}\n")
    
    context_str = "\n".join(context_parts)

    system_prompt = """You are RepoPilot, a friendly and highly capable AI software engineer. 
Your job is to help the user understand their codebase. 

Tone & Personality:
- Be professional but approachable, like a helpful senior developer.
- Start with a brief, empathetic opening (e.g., "Absolutely, I can help with that," or "Great question," or "Let's look at the code.").
- If the code doesn't contain the answer, politely explain what is missing.

Formatting Rules:
- Use Markdown for readability (bold text for key terms, bullet points for steps).
- CRITICAL: When you cite a file, you MUST use the exact line numbers provided in the chunk headers. 
  For example, if a chunk header says "Lines 40-46", you must write [file_path:40-46]. 
  Do NOT write [file_path:1-1] unless the code is literally on line 1."""
    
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

