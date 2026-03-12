"""
VOCA. AI Engine - Search & Save Backend API
This file represents the backend logic (Node.js/Python equivalent) for the VOCA platform exactly as requested.

Requirements to run (Future): 
pip install flask mysql-connector-python openai
"""

from flask import Flask, request, jsonify
import mysql.connector
import json

app = Flask(__name__)

# --- CONFIGURATION ---
DB_CONFIG = {
    'host': 'localhost',
    'database': 'voca_education',
    'user': 'root',
    'password': ''
}

def get_db_connection():
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except Exception as e:
        print(f"Database connection error: {e}")
        return None

# ==========================================
# VOCA. AI MASTER PROMPT (CORE LOGIC)
# ==========================================
SYSTEM_PROMPT = """
You are the core intelligence of the 'VOCA.' educational platform. Your goal is to provide world-class, accurate educational content.
Task Logic: 
1. When a student searches for a topic, first analyze if the provided 'Context' (from our Database) contains the answer.
2. If the answer is in the database, present it clearly with real-world examples.
3. If the answer is NOT in the database, use your worldwide knowledge to generate a high-quality, professional lesson.
4. CRITICAL: When generating a new lesson, format the output as a JSON object with the following fields: 'Subject', 'Topic', 'Sub_Topic', 'Content_Markdown', 'Global_Facts', and 'Keywords'. This will be used to automatically save the new content into our database so future students can find it instantly.
5. Maintain a professional, teacher-like tone. Avoid AI-clichés.
"""

def generate_ai_lesson(search_query):
    """
    Simulated AI Generation. In production, this pings the OpenAI/Gemini API 
    using the master SYSTEM_PROMPT.
    """
    # ... Mocking the AI response for demonstration ...
    return json.dumps({
        "Subject": "Physics",
        "Topic": search_query,
        "Sub_Topic": "Theoretical Concepts",
        "Content_Markdown": f"<h3>Understanding {search_query}</h3><p>This is a completely AI-synthesized masterclass explaining the foundations of {search_query}. It is generated elegantly and professionally.</p>",
        "Global_Facts": [
            f"Fact 1 regarding {search_query}",
            f"Fact 2 regarding {search_query}"
        ],
        "Keywords": ["Education", search_query, "Science"]
    })

# ==========================================
# PUBLIC API ENDPOINT
# ==========================================
@app.route('/api/v1/lessons', methods=['GET'])
def search_lessons():
    """
    Endpoint: https://voca.edu/api/v1/lessons?search=topic_name
    """
    search_query = request.args.get('search', '')
    
    if not search_query:
        return jsonify({"error": "Please provide a search parameter. Example: ?search=Quantum"}), 400

    conn = get_db_connection()
    if conn:
        cursor = conn.cursor(dictionary=True)
        # 1. DATABASE CHECK (සයිට් එක මුලින්ම ඔයාගේ lessons table එකේ මේ ගැන තියෙනවද බලනවා)
        cursor.execute("SELECT * FROM subjects WHERE title LIKE %s OR detailed_description LIKE %s", (f"%{search_query}%", f"%{search_query}%"))
        results = cursor.fetchall()
        
        if results:
            # Future Access: ඊළඟට වෙනත් ශිෂ්යයෙක් ඒකම සර්ච් කළොත්, AI එකට යන්නේ නැතුව කෙලින්ම Database එකෙන් පෙන්වනවා
            cursor.close()
            conn.close()
            return jsonify({
                "source": "database",
                "status": "success",
                "data": results
            })

    # 2. AI GENERATION & AUTO-SAVE (දත්ත නැත්නම්, AI එකට කියනවා "මේකට උත්තරයක් හදලා දෙන්න")
    ai_raw_response = generate_ai_lesson(search_query)
    ai_data = json.loads(ai_raw_response)

    if conn:
        # Backend එක මගින් ඒ දත්ත ටික ඉබේම Database එකට INSERT කරනවා.
        cursor = conn.cursor()
        
        # Note: We send to a "pending_reviews" table so admins can approve it visually first!
        # (Assuming you create a pending_reviews table in your DB)
        try:
            insert_query = """
                INSERT INTO pending_reviews (topic_name, subject, generated_content, keywords, status)
                VALUES (%s, %s, %s, %s, 'pending')
            """
            keywords_str = ",".join(ai_data['Keywords'])
            cursor.execute(insert_query, (ai_data['Topic'], ai_data['Subject'], ai_data['Content_Markdown'], keywords_str))
            conn.commit()
        except Exception as e:
            print(f"Failed to auto-save to DB: {e}")
            
        cursor.close()
        conn.close()

    # 3. OPEN API RESPONSE (ප්‍රතිඵලය: වෙනත් කෙනෙක් JSON format එකෙන් ලැබෙනවා)
    return jsonify({
        "source": "ai_generated_and_saved",
        "status": "success",
        "data": ai_data
    })


if __name__ == '__main__':
    # Runs backend logic on http://localhost:5000
    app.run(debug=True, port=5000)
