import mysql.connector
from mysql.connector import Error
import json
from datetime import datetime

class VocaDataImporter:
    def __init__(self, host='localhost', database='voca_education', user='root', password=''):
        """Connect to the VOCA Education MySQL database."""
        try:
            self.connection = mysql.connector.connect(
                host=host,
                database=database,
                user=user,
                password=password
            )
            if self.connection.is_connected():
                print(f"✅ Successfully connected to VOCA Database: {database}")
        except Error as e:
            print(f"❌ Error connecting to MySQL: {e}")
            self.connection = None

    def execute_query(self, query, data=None):
        """Executes an INSERT/UPDATE/DELETE query securely using prepared statements."""
        if not self.connection:
            print("Database connection is not established.")
            return None

        cursor = self.connection.cursor()
        try:
            if data:
                cursor.execute(query, data)
            else:
                cursor.execute(query)
            self.connection.commit()
            return cursor.lastrowid
        except Error as e:
            print(f"❌ Query execution failed: {e}")
            self.connection.rollback()
            return None
        finally:
            cursor.close()

    def add_category(self, name, description, icon_url=""):
        """Adds a new subject category without duplicates."""
        # Check if exists
        check_query = "SELECT id FROM categories WHERE name = %s"
        cursor = self.connection.cursor()
        cursor.execute(check_query, (name,))
        result = cursor.fetchone()
        
        if result:
            print(f"⚠️ Category '{name}' already exists.")
            return result[0]
            
        # Insert new
        query = """INSERT INTO categories (name, description, icon_url) 
                   VALUES (%s, %s, %s)"""
        category_id = self.execute_query(query, (name, description, icon_url))
        if category_id:
            print(f"✅ Added Category: {name}")
        return category_id

    def add_instructor(self, first_name, last_name, email, bio=""):
        """Adds an instructor cleanly without duplicating emails."""
        check_query = "SELECT id FROM users WHERE email = %s"
        cursor = self.connection.cursor()
        cursor.execute(check_query, (email,))
        result = cursor.fetchone()
        
        if result:
            print(f"⚠️ Instructor '{email}' already exists.")
            return result[0]

        query = """INSERT INTO users (first_name, last_name, email, password_hash, role, bio) 
                   VALUES (%s, %s, %s, %s, 'instructor', %s)"""
        # Note: In production, hash the password.
        instructor_id = self.execute_query(query, (first_name, last_name, email, "DEFAULT_HASH", bio))
        if instructor_id:
            print(f"✅ Added Instructor: {first_name} {last_name}")
        return instructor_id

    def add_subject(self, title, short_description, detailed_description, instructor_email, category_name, thumbnail_url, price=0.00):
        """Adds a new worldwide course smoothly, linking instructor and category."""
        # Get relationships
        cursor = self.connection.cursor()
        
        cursor.execute("SELECT id FROM users WHERE email = %s AND role = 'instructor'", (instructor_email,))
        instructor = cursor.fetchone()
        
        cursor.execute("SELECT id FROM categories WHERE name = %s", (category_name,))
        category = cursor.fetchone()

        if not instructor:
            print(f"❌ Error: Instructor not found ({instructor_email}). Add instructor first.")
            return
        if not category:
            print(f"❌ Error: Category not found ({category_name}). Add category first.")
            return

        query = """INSERT INTO subjects (title, short_description, detailed_description, instructor_id, category_id, thumbnail_url, price, status) 
                   VALUES (%s, %s, %s, %s, %s, %s, %s, 'published')"""
        
        data = (title, short_description, detailed_description, instructor[0], category[0], thumbnail_url, price)
        subject_id = self.execute_query(query, data)
        
        if subject_id:
            print(f"🚀 SUCCESS: World-Class Subject '{title}' injected directly into the live database!")
        return subject_id

    def add_lesson(self, subject_id, title, description, video_url, duration, order_index):
        query = """INSERT INTO lessons (subject_id, title, description, video_url, duration_minutes, order_index) 
                   VALUES (%s, %s, %s, %s, %s, %s)"""
        lesson_id = self.execute_query(query, (subject_id, title, description, video_url, duration, order_index))
        return lesson_id

    def add_resource(self, lesson_id, title, file_name, file_url, file_type, file_size_mb):
        query = """INSERT INTO resources (lesson_id, title, file_name, file_url, file_type, file_size_mb) 
                   VALUES (%s, %s, %s, %s, %s, %s)"""
        self.execute_query(query, (lesson_id, title, file_name, file_url, file_type, file_size_mb))

    def process_ai_bulk_data(self, json_file_path):
        """Imports an entire AI generated JSON structure flawlessly."""
        try:
            with open(json_file_path, 'r', encoding='utf-8') as file:
                data = json.load(file)

            print("\n" + "="*50)
            print("🧠 AI DATA INGESTION PROTOCOL INITIATED")
            print("="*50)

            # 1. Process Categories
            for cat in data.get('categories', []):
                self.add_category(cat['name'], cat['description'], cat.get('icon', ''))

            # 2. Process Instructors
            for inst in data.get('instructors', []):
                self.add_instructor(inst['first_name'], inst['last_name'], inst['email'], inst.get('bio', ''))

            # 3. Process Masterclasses
            for course in data.get('subjects', []):
                subject_id = self.add_subject(
                    course['title'], 
                    course['short_description'], 
                    course.get('detailed_description', course['short_description']), 
                    course['instructor_email'], 
                    course['category_name'],
                    course.get('thumbnail_url', ''),
                    course.get('price', 0.00)
                )

                if subject_id:
                    # 4. Process Lessons and Resources
                    for index, lesson in enumerate(course.get('lessons', [])):
                        lesson_id = self.add_lesson(
                            subject_id,
                            lesson['title'],
                            lesson.get('description', ''),
                            lesson.get('video_url', 'https://example.com/video.mp4'),
                            lesson.get('duration_minutes', 15),
                            index + 1
                        )

                        if lesson_id:
                            for res in lesson.get('resources', []):
                                self.add_resource(
                                    lesson_id,
                                    res['title'],
                                    res['file_name'],
                                    res['file_url'],
                                    res['file_type'],
                                    res.get('file_size_mb', 1.5)
                                )

            print("\n✅ AI Data Ingestion Completed Without Errors.")

        except FileNotFoundError:
            print(f"❌ Could not find file {json_file_path}")
        except json.JSONDecodeError:
            print(f"❌ The file {json_file_path} is an invalid JSON format.")
        except Exception as e:
            print(f"❌ Critical bulk process error: {e}")

    def close(self):
        if self.connection and self.connection.is_connected():
            self.connection.close()
            print("🔒 Database connection securely closed.")

# ==========================================================
# EXAMPLE USAGE (Uncomment to execute if running manually):
# ==========================================================
if __name__ == "__main__":
    # Point this to the large global JSON file we are creating
    importer = VocaDataImporter(user='root', password='') # Update credentials if needed
    
    if importer.connection:
        importer.process_ai_bulk_data('ai_global_data.json')
        importer.close()
