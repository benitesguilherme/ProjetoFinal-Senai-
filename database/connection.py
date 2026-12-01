"""Conexões SQLite locais e PostgreSQL para a demonstração hospedada."""

import os
import sqlite3
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

import psycopg


def database_url():
    if os.environ.get("CINESENAI_TESTING"):
        return None
    return os.environ.get("CINESENAI_DATABASE_URL") or os.environ.get("DATABASE_URL")


def cinema_now():
    if database_url():
        return datetime.now(ZoneInfo("America/Sao_Paulo")).replace(tzinfo=None)
    return datetime.now()


class PostgresRow(dict):
    def __getitem__(self, key):
        if isinstance(key, int):
            return tuple(self.values())[key]
        return super().__getitem__(key)


def postgres_row(cursor):
    if cursor.description is None:
        return tuple
    names = [column.name for column in cursor.description]
    return lambda values: PostgresRow(zip(names, values))


class PostgresCursor(psycopg.ClientCursor):
    """Usa o mesmo marcador de parâmetros das consultas SQLite do projeto."""

    def execute(self, query, params=None, **kwargs):
        if params is not None:
            query = query.replace("%", "%%").replace("?", "%s")
        return super().execute(query, params, **kwargs)

    def executemany(self, query, params_seq, **kwargs):
        query = query.replace("%", "%%").replace("?", "%s")
        return super().executemany(query, params_seq, **kwargs)


def connect(sqlite_path):
    url = database_url()
    if url:
        return psycopg.connect(url, connect_timeout=8, row_factory=postgres_row, cursor_factory=PostgresCursor)
    if os.environ.get("VERCEL") and not os.environ.get("CINESENAI_TESTING"):
        raise RuntimeError("Configure DATABASE_URL para a demonstração na Vercel.")
    conn = sqlite3.connect(sqlite_path)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def begin_write(conn):
    if database_url():
        conn.execute("SELECT pg_advisory_xact_lock(643116203)")
    else:
        conn.execute("BEGIN IMMEDIATE")


def session_conflicts(conn, room, start, duration, *, active_only=False):
    """Inclui os 20 minutos de intervalo após cada sessão."""
    end = start + timedelta(minutes=duration + 20)
    query = """SELECT s.data_hora, e.duracao FROM sessoes s
               JOIN eventos e ON e.id=s.evento_id
               WHERE s.sala_id=? AND s.data_hora<?"""
    if active_only:
        query += " AND s.ativa=1"
    candidates = conn.execute(query, (room, end.isoformat(sep=" ", timespec="seconds")))
    return any(
        datetime.fromisoformat(row["data_hora"]) + timedelta(minutes=row["duracao"] + 20) > start
        for row in candidates
    )
