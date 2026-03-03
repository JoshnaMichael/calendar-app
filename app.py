from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
import uuid

app = Flask(__name__, static_folder='frontend', static_url_path='')
CORS(app)

# ================= DATABASE CONNECTION =================
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="Nous@12345",  # 🔴 CHANGE THIS
    database="calendar_db"
)

cursor = db.cursor(dictionary=True)

# ================= SERVE FRONTEND =================
@app.route('/')
def home():
    return app.send_static_file('index.html')


# ================= CREATE EVENT =================
@app.route('/events', methods=['POST'])
def create_event():
    try:
        data = request.json
        event_id = str(uuid.uuid4())

        cursor.execute(
            "INSERT INTO events (id, title, date, description) VALUES (%s, %s, %s, %s)",
            (event_id, data['title'], data['date'], data.get('description', ''))
        )
        db.commit()

        return jsonify({"id": event_id}), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ================= GET ALL EVENTS =================
@app.route('/events', methods=['GET'])
def get_events():
    try:
        cursor.execute("SELECT * FROM events ORDER BY date")
        events = cursor.fetchall()
        return jsonify(events)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ================= UPDATE EVENT =================
@app.route('/events/<event_id>', methods=['PUT'])
def update_event(event_id):
    try:
        data = request.json

        cursor.execute(
            "UPDATE events SET title=%s, date=%s, description=%s WHERE id=%s",
            (data['title'], data['date'], data.get('description', ''), event_id)
        )
        db.commit()

        if cursor.rowcount == 0:
            return jsonify({"error": "Event not found"}), 404

        return jsonify({"message": "Event updated successfully"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ================= DELETE EVENT =================
@app.route('/events/<event_id>', methods=['DELETE'])
def delete_event(event_id):
    try:
        cursor.execute("DELETE FROM events WHERE id=%s", (event_id,))
        db.commit()

        if cursor.rowcount == 0:
            return jsonify({"error": "Event not found"}), 404

        return jsonify({"message": "Event deleted successfully"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ================= RUN SERVER =================
if __name__ == '__main__':
    app.run(debug=True)