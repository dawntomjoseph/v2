from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3

DB = 'campus.db'  # The database created by init_db.py

app = Flask(__name__)
CORS(app)

# ===== Admin login =====
@app.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    conn = sqlite3.connect(DB)
    c = conn.cursor()
    c.execute("SELECT * FROM admin WHERE username=? AND password=?", (username, password))
    result = c.fetchone()
    conn.close()
    return jsonify({'success': bool(result)})

# ===== Add Room/Lab =====
@app.route('/add-room', methods=['POST'])
def add_room():
    data = request.json
    conn = sqlite3.connect(DB)
    c = conn.cursor()
    c.execute('''
        INSERT INTO rooms (room_name, block, floor, department, class_name, type, faculty_name)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', (data['room_name'], data['block'], data['floor'], data['department'],
          data['class_name'], data['type'], data.get('faculty_name','')))
    conn.commit()
    conn.close()
    return jsonify({'success': True})

# ===== Fetch all rooms =====
@app.route('/rooms', methods=['GET'])
def get_rooms():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    c.execute("SELECT * FROM rooms")
    rows = [dict(ix) for ix in c.fetchall()]
    conn.close()
    return jsonify(rows)

# ===== Delete room =====
@app.route('/rooms/<int:id>', methods=['DELETE'])
def delete_room(id):
    conn = sqlite3.connect(DB)
    c = conn.cursor()
    c.execute("DELETE FROM rooms WHERE room_id=?", (id,))
    conn.commit()
    conn.close()
    return jsonify({'success': True})

# ===== Search =====
@app.route('/search', methods=['GET'])
def search():
    query = request.args.get('q','')
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    c.execute("""SELECT * FROM rooms WHERE
                 room_name LIKE ? OR
                 department LIKE ? OR
                 class_name LIKE ?""",
              ('%'+query+'%','%'+query+'%','%'+query+'%'))
    rows = [dict(ix) for ix in c.fetchall()]
    conn.close()
    return jsonify(rows)

# ===== Department filter =====
@app.route('/department/<dept>', methods=['GET'])
def department(dept):
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    c.execute("SELECT * FROM rooms WHERE department=?", (dept,))
    rows = [dict(ix) for ix in c.fetchall()]
    conn.close()
    return jsonify(rows)

if __name__ == "__main__":
    app.run(debug=True)
