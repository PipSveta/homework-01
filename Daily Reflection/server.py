import json
import sqlite3
from contextlib import closing
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit


BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "daily_reflection.sqlite3"
MAX_REQUEST_SIZE = 2 * 1024 * 1024


def connect_database():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def initialize_database():
    with closing(connect_database()) as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS app_state (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                user_name TEXT NOT NULL,
                user_email TEXT NOT NULL,
                is_pro INTEGER NOT NULL CHECK (is_pro IN (0, 1))
            );
            CREATE TABLE IF NOT EXISTS question_sets (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                position INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS questions (
                id TEXT PRIMARY KEY,
                text TEXT NOT NULL,
                position INTEGER NOT NULL,
                set_id TEXT REFERENCES question_sets(id) ON DELETE CASCADE
            );
            CREATE TABLE IF NOT EXISTS tags (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL UNIQUE
            );
            CREATE TABLE IF NOT EXISTS entries (
                id TEXT PRIMARY KEY,
                author TEXT NOT NULL,
                date TEXT NOT NULL UNIQUE,
                free_note TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                question_set_id TEXT REFERENCES question_sets(id)
            );
            CREATE TABLE IF NOT EXISTS answers (
                entry_id TEXT NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
                question_id TEXT NOT NULL,
                text TEXT NOT NULL,
                PRIMARY KEY (entry_id, question_id)
            );
            CREATE TABLE IF NOT EXISTS entry_tags (
                entry_id TEXT NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
                tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
                PRIMARY KEY (entry_id, tag_id)
            );
            """
        )
        question_columns = {
            row["name"] for row in connection.execute("PRAGMA table_info(questions)")
        }
        if "set_id" not in question_columns:
            connection.execute(
                "ALTER TABLE questions ADD COLUMN set_id TEXT REFERENCES question_sets(id) ON DELETE CASCADE"
            )

        entry_columns = {
            row["name"] for row in connection.execute("PRAGMA table_info(entries)")
        }
        if "question_set_id" not in entry_columns:
            connection.execute(
                "ALTER TABLE entries ADD COLUMN question_set_id TEXT REFERENCES question_sets(id)"
            )

        with connection:
            set_count = connection.execute(
                "SELECT COUNT(*) FROM question_sets"
            ).fetchone()[0]
            if set_count == 0:
                connection.execute(
                    "INSERT INTO question_sets (id, name, position) VALUES (?, ?, ?)",
                    ("qs_default", "Основной набор", 1),
                )

            default_set_id = connection.execute(
                "SELECT id FROM question_sets ORDER BY position, id LIMIT 1"
            ).fetchone()["id"]
            connection.execute(
                """
                UPDATE questions SET set_id = ?
                WHERE set_id IS NULL
                   OR set_id NOT IN (SELECT id FROM question_sets)
                """,
                (default_set_id,),
            )
            connection.execute(
                """
                UPDATE entries SET question_set_id = ?
                WHERE question_set_id IS NULL
                   OR question_set_id NOT IN (SELECT id FROM question_sets)
                """,
                (default_set_id,),
            )


def require_string(value, field):
    if not isinstance(value, str):
        raise ValueError(f"{field} должен быть строкой")
    return value


def validate_state(state):
    if not isinstance(state, dict):
        raise ValueError("Состояние должно быть объектом")

    user = state.get("user")
    subscription = state.get("subscription")
    raw_question_sets = state.get("questionSets")
    legacy_questions = state.get("questions")
    tags = state.get("tags")
    entries = state.get("entries")
    if not isinstance(user, dict) or not isinstance(subscription, dict):
        raise ValueError("Не заданы профиль или подписка")
    if not isinstance(tags, list) or not isinstance(entries, list):
        raise ValueError("Метки и записи должны быть списками")
    if not isinstance(subscription.get("isPro"), bool):
        raise ValueError("Флаг подписки должен быть логическим значением")

    if raw_question_sets is None:
        if not isinstance(legacy_questions, list):
            raise ValueError("Наборы вопросов должны быть списком")
        raw_question_sets = [
            {"id": "qs_default", "name": "Основной набор", "questions": legacy_questions}
        ]
    if not isinstance(raw_question_sets, list) or not raw_question_sets:
        raise ValueError("Добавьте хотя бы один набор вопросов")

    clean_question_sets = []
    question_set_ids = set()
    question_ids = set()
    for set_position, question_set in enumerate(raw_question_sets, start=1):
        if not isinstance(question_set, dict) or not isinstance(
            question_set.get("questions"), list
        ):
            raise ValueError("Некорректный набор вопросов")
        set_id = require_string(question_set.get("id"), "ID набора")
        set_name = require_string(question_set.get("name"), "Название набора").strip()
        if not set_id or not set_name or set_id in question_set_ids:
            raise ValueError("ID набора должен быть уникальным, а название — непустым")
        question_set_ids.add(set_id)

        clean_questions = []
        for question in question_set["questions"]:
            if not isinstance(question, dict):
                raise ValueError("Некорректный вопрос")
            question_id = require_string(question.get("id"), "ID вопроса")
            text = require_string(question.get("text"), "Текст вопроса")
            position = question.get("order")
            if type(position) is not int:
                raise ValueError("Порядок вопроса должен быть целым числом")
            if not question_id or question_id in question_ids:
                raise ValueError("ID вопросов должны быть непустыми и уникальными")
            question_ids.add(question_id)
            clean_questions.append((question_id, text, position))

        clean_question_sets.append(
            {
                "id": set_id,
                "name": set_name,
                "position": set_position,
                "questions": clean_questions,
            }
        )

    clean_tags = []
    tag_ids = set()
    for tag in tags:
        if not isinstance(tag, dict):
            raise ValueError("Некорректная метка")
        tag_id = require_string(tag.get("id"), "ID метки")
        tag_name = require_string(tag.get("name"), "Название метки")
        if not tag_id or tag_id in tag_ids:
            raise ValueError("ID меток должны быть непустыми и уникальными")
        tag_ids.add(tag_id)
        clean_tags.append((tag_id, tag_name))

    default_set_id = clean_question_sets[0]["id"]
    valid_tag_ids = {tag[0] for tag in clean_tags}
    entry_ids = set()
    dates = set()
    clean_entries = []
    for entry in entries:
        if not isinstance(entry, dict):
            raise ValueError("Некорректная запись")
        answers = entry.get("answers", {})
        tag_ids_for_entry = entry.get("tagIds", [])
        if not isinstance(answers, dict) or not isinstance(tag_ids_for_entry, list):
            raise ValueError("Некорректные ответы или метки записи")
        entry_id = require_string(entry.get("id"), "ID записи")
        date = require_string(entry.get("date"), "Дата")
        question_set_id = require_string(
            entry.get("questionSetId", default_set_id), "ID набора записи"
        )
        if not entry_id or entry_id in entry_ids or not date or date in dates:
            raise ValueError("ID записей и даты должны быть непустыми и уникальными")
        if question_set_id not in question_set_ids:
            raise ValueError("Набор вопросов записи не существует")
        entry_ids.add(entry_id)
        dates.add(date)
        clean_answers = [
            (require_string(question_id, "ID вопроса"), require_string(answer, "Ответ"))
            for question_id, answer in answers.items()
        ]
        clean_tag_ids = [
            require_string(tag_id, "ID метки") for tag_id in tag_ids_for_entry
        ]
        if any(tag_id not in valid_tag_ids for tag_id in clean_tag_ids):
            raise ValueError("Запись ссылается на несуществующую метку")
        clean_entries.append(
            {
                "id": entry_id,
                "author": require_string(entry.get("author", ""), "Автор"),
                "date": date,
                "question_set_id": question_set_id,
                "free_note": require_string(entry.get("freeNote", ""), "Заметка"),
                "updated_at": require_string(entry.get("updatedAt", ""), "Время изменения"),
                "answers": clean_answers,
                "tag_ids": clean_tag_ids,
            }
        )

    return {
        "user_name": require_string(user.get("name", ""), "Имя пользователя"),
        "user_email": require_string(user.get("email", ""), "Электронная почта"),
        "is_pro": subscription["isPro"],
        "question_sets": clean_question_sets,
        "tags": clean_tags,
        "entries": clean_entries,
    }


def read_state():
    with closing(connect_database()) as connection:
        app_state = connection.execute(
            "SELECT user_name, user_email, is_pro FROM app_state WHERE id = 1"
        ).fetchone()
        if app_state is None:
            return {"initialized": False, "state": None}

        question_set_rows = connection.execute(
            "SELECT id, name FROM question_sets ORDER BY position, id"
        ).fetchall()
        question_sets = [
            {"id": row["id"], "name": row["name"], "questions": []}
            for row in question_set_rows
        ]
        question_sets_by_id = {question_set["id"]: question_set for question_set in question_sets}
        question_rows = connection.execute(
            "SELECT id, text, position, set_id FROM questions ORDER BY set_id, position"
        ).fetchall()
        for row in question_rows:
            question_sets_by_id[row["set_id"]]["questions"].append(
                {"id": row["id"], "text": row["text"], "order": row["position"]}
            )
        tags = connection.execute("SELECT id, name FROM tags ORDER BY rowid").fetchall()
        entries = connection.execute(
            """
            SELECT id, author, date, free_note, updated_at, question_set_id
            FROM entries ORDER BY date
            """
        ).fetchall()

        state = {
            "user": {"name": app_state["user_name"], "email": app_state["user_email"]},
            "subscription": {"isPro": bool(app_state["is_pro"])},
            "questionSets": question_sets,
            "tags": [{"id": row["id"], "name": row["name"]} for row in tags],
            "entries": [],
        }

        for row in entries:
            answers = connection.execute(
                "SELECT question_id, text FROM answers WHERE entry_id = ?", (row["id"],)
            ).fetchall()
            tag_rows = connection.execute(
                "SELECT tag_id FROM entry_tags WHERE entry_id = ?", (row["id"],)
            ).fetchall()
            state["entries"].append(
                {
                    "id": row["id"],
                    "author": row["author"],
                    "date": row["date"],
                    "questionSetId": row["question_set_id"],
                    "answers": {answer["question_id"]: answer["text"] for answer in answers},
                    "freeNote": row["free_note"],
                    "tagIds": [tag["tag_id"] for tag in tag_rows],
                    "updatedAt": row["updated_at"],
                }
            )

        return {"initialized": True, "state": state}


def write_state(state):
    clean = validate_state(state)
    with closing(connect_database()) as connection:
        with connection:
            connection.execute("DELETE FROM entries")
            connection.execute("DELETE FROM tags")
            connection.execute("DELETE FROM questions")
            connection.execute("DELETE FROM question_sets")
            connection.execute(
                """
                INSERT INTO app_state (id, user_name, user_email, is_pro)
                VALUES (1, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    user_name = excluded.user_name,
                    user_email = excluded.user_email,
                    is_pro = excluded.is_pro
                """,
                (clean["user_name"], clean["user_email"], clean["is_pro"]),
            )
            connection.executemany(
                "INSERT INTO question_sets (id, name, position) VALUES (?, ?, ?)",
                [
                    (question_set["id"], question_set["name"], question_set["position"])
                    for question_set in clean["question_sets"]
                ],
            )
            for question_set in clean["question_sets"]:
                connection.executemany(
                    "INSERT INTO questions (id, text, position, set_id) VALUES (?, ?, ?, ?)",
                    [
                        (question_id, text, position, question_set["id"])
                        for question_id, text, position in question_set["questions"]
                    ],
                )
            connection.executemany(
                "INSERT INTO tags (id, name) VALUES (?, ?)", clean["tags"]
            )
            for entry in clean["entries"]:
                connection.execute(
                    """
                    INSERT INTO entries (
                        id, author, date, free_note, updated_at, question_set_id
                    )
                    VALUES (?, ?, ?, ?, ?, ?)
                    """,
                    (
                        entry["id"],
                        entry["author"],
                        entry["date"],
                        entry["free_note"],
                        entry["updated_at"],
                        entry["question_set_id"],
                    ),
                )
                connection.executemany(
                    "INSERT INTO answers (entry_id, question_id, text) VALUES (?, ?, ?)",
                    [
                        (entry["id"], question_id, answer)
                        for question_id, answer in entry["answers"]
                    ],
                )
                connection.executemany(
                    "INSERT INTO entry_tags (entry_id, tag_id) VALUES (?, ?)",
                    [(entry["id"], tag_id) for tag_id in entry["tag_ids"]],
                )


def delete_entry(entry_id):
    with closing(connect_database()) as connection:
        with connection:
            cursor = connection.execute(
                "DELETE FROM entries WHERE id = ?", (entry_id,)
            )
            return cursor.rowcount == 1


class ReflectionHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def send_json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if urlsplit(self.path).path == "/api/state":
            self.send_json(200, read_state())
            return
        super().do_GET()

    def do_DELETE(self):
        path = urlsplit(self.path).path
        prefix = "/api/entries/"
        if not path.startswith(prefix):
            self.send_json(404, {"error": "Маршрут не найден"})
            return

        encoded_entry_id = path[len(prefix):]
        if not encoded_entry_id or "/" in encoded_entry_id:
            self.send_json(400, {"error": "Некорректный ID записи"})
            return

        try:
            deleted = delete_entry(unquote(encoded_entry_id))
        except sqlite3.Error:
            self.send_json(500, {"error": "Не удалось удалить запись из SQLite"})
            return

        if not deleted:
            self.send_json(404, {"error": "Запись не найдена"})
            return

        self.send_json(200, {"ok": True})

    def do_PUT(self):
        if urlsplit(self.path).path != "/api/state":
            self.send_error(404, "Not found")
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length < 1 or length > MAX_REQUEST_SIZE:
                self.send_json(413, {"error": "Размер запроса должен быть до 2 МБ"})
                return
            state = json.loads(self.rfile.read(length))
            write_state(state)
        except (ValueError, json.JSONDecodeError) as error:
            self.send_json(400, {"error": str(error)})
            return
        except sqlite3.IntegrityError as error:
            self.send_json(400, {"error": f"Нарушена целостность данных: {error}"})
            return
        except sqlite3.Error:
            self.send_json(500, {"error": "Не удалось записать данные в SQLite"})
            return

        self.send_json(200, {"ok": True})


if __name__ == "__main__":
    initialize_database()
    server = ThreadingHTTPServer(("127.0.0.1", 8000), ReflectionHandler)
    print("Daily Reflection is running at http://127.0.0.1:8000")
    print(f"SQLite database: {DATABASE_PATH}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
    finally:
        server.server_close()
