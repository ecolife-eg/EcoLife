import os
import json
import sqlite3
from http.server import HTTPServer, SimpleHTTPRequestHandler

DB_NAME = "ecolife.db"

def init_db():
    conn = sqlite3.connect(DB_NAME)
    conn.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE,
            password TEXT,
            phone TEXT
        )
    ''')
    conn.commit()
    conn.close()

init_db()

DISEASES = {
    0: {
        "title": "🌿 الورقة سليمة وبصحة ممتازة!",
        "cause": "توازن ممتاز في الكلوروفيل وخلو الأنسجة من الفطريات.",
        "cure": "• لا يحتاج النبات لأي علاج طارئ.\n• امسح الأوراق بقطعة قماش مبللة أسبوعياً.",
        "prevent": "استمر في الري المعتدل."
    },
    1: {
        "title": "🍂 اصفرار الأوراق (زيادة ري أو نقص نيتروجين)",
        "cause": "الإفراط في مياه الري أو نقص عنصر النيتروجين.",
        "cure": "1. أوقف الري 3 أيام.\n2. أضف ملعقة من تفل القهوة الجاف.",
        "prevent": "افحص رطوبة التربة قبل الري."
    },
    3: {
        "title": "🔥 احتراق الحواف أو اللفحة المبكرة",
        "cause": "التعرض لشمس الظهيرة الحارقة أو فطر اللفحة المبكرة.",
        "cure": "1. انقل النبات لمكان نصف ظليل.\n2. رش الأوراق بمحلول الحليب المخفف (1:3).",
        "prevent": "اروِ بماء مركون 24 ساعة."
    },
    6: {
        "title": "❄️ البياض الدقيقي الفطري",
        "cause": "عدوى فطرية بسبب الرطوبة وسوء التهوية.",
        "cure": "1. اخلط ملعقة بيكربونات الصوديوم + نصف ملعقة صابون سائل + لتر ماء.\n2. رش الأوراق صباحاً.",
        "prevent": "اروِ التربة مباشرة وتجنب بلل الأوراق."
    },
    8: {
        "title": "🐛 إصابة بحشرة المنّ",
        "cause": "آفة حشرية تمتص عصارة النبات.",
        "cure": "1. اغسل الأوراق بالماء.\n2. رش بمنقوع 4 فصوص ثوم مهروسة في لتر ماء.",
        "prevent": "ازرع النعناع بجانب محاصيلك."
    },
    20: {
        "title": "🌑 العفن الهبابي",
        "cause": "فطر ينمو في الرطوبة العالية.",
        "cure": "1. امسح الأوراق بماء دافئ وصابون سائل.\n2. انثر القرفة على التربة.",
        "prevent": "حسّن التهوية حول النبات."
    }
}

class EcoLifeHandler(SimpleHTTPRequestHandler):
    def do_POST(self):
        content_length = int(self.headers.get('Content-Length', 0))
        raw_data = self.rfile.read(content_length).decode('utf-8')
        data = json.loads(raw_data) if raw_data else {}

        if self.path == '/api/signup':
            try:
                conn = sqlite3.connect(DB_NAME)
                conn.execute(
                    "INSERT INTO users (email, password, phone) VALUES (?, ?, ?)",
                    (data['email'], data['password'], data.get('phone', ''))
                )
                conn.commit()
                conn.close()
                self._json({"success": True})
            except sqlite3.IntegrityError:
                self._json({"success": False, "message": "هذا البريد مسجل بالفعل!"})

        elif self.path == '/api/login':
            conn = sqlite3.connect(DB_NAME)
            u = conn.execute(
                "SELECT email, phone FROM users WHERE email=? AND password=?",
                (data['email'], data['password'])
            ).fetchone()
            conn.close()
            if u:
                self._json({"success": True, "user": {"email": u[0], "phone": u[1]}})
            else:
                self._json({"success": False, "message": "بيانات الدخول غير صحيحة!"})

        elif self.path == '/api/forgot':
            conn = sqlite3.connect(DB_NAME)
            cur = conn.execute(
                "UPDATE users SET password=? WHERE email=?",
                (data['password'], data['email'])
            )
            conn.commit()
            ok = cur.rowcount
            conn.close()
            self._json({"success": bool(ok), "message": "" if ok else "البريد غير مسجل!"})

        elif self.path == '/api/analyze-plant':
            fn = data.get('filename', '').lower()
            c = data.get('colors', {})
            p = c.get('powdery', 0)
            y = c.get('yellow', 0)
            br = c.get('brown', 0)
            g = c.get('green', 0)

            if 'دقيقي' in fn or 'بياض' in fn or 'white' in fn:
                did = 6
            elif 'اصفر' in fn or 'yellow' in fn:
                did = 1
            elif 'بني' in fn or 'brown' in fn:
                did = 3
            elif 'من' in fn or 'aphid' in fn:
                did = 8
            elif 'عفن' in fn or 'black' in fn:
                did = 20
            elif y > 350 and y > br:
                did = 1
            elif br > 320 and br > y:
                did = 3
            elif p > 220 and g > 300:
                did = 6
            else:
                did = 0

            self._json({"success": True, "disease": DISEASES.get(did, DISEASES[0])})

        elif self.path == '/api/analyze-plastic':
            fn = data.get('filename', '').lower()
            num = 5
            for d in ['1', '2', '3', '4', '5', '6', '7']:
                if d in fn:
                    num = int(d)
                    break
            self._json({"success": True, "number": num})

    def _json(self, obj):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.end_headers()
        self.wfile.write(json.dumps(obj, ensure_ascii=False).encode('utf-8'))

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 8000))
    print(f"🚀 سيرفر EcoLife يعمل الآن على الرابط: http://localhost:{port}")
    HTTPServer(('0.0.0.0', port), EcoLifeHandler).serve_forever()
