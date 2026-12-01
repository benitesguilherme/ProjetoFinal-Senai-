"""
Módulo de Acesso e Gerenciamento do Banco de Dados SQLite
CineSENAI & Teatro
"""

import os
from contextlib import closing

from database.catalog import prepare_catalog
from database.connection import begin_write, cinema_now
from database.seed import get_db_connection, init_db, DB_PATH

def get_db():
    return get_db_connection()


def prepare_hosted_database(today):
    with closing(get_db()) as conn, conn:
        begin_write(conn)
        conn.execute("CREATE TABLE IF NOT EXISTS agenda_demo (dia TEXT PRIMARY KEY)")
        if conn.execute("SELECT 1 FROM agenda_demo WHERE dia=?", (today,)).fetchone():
            return
        init_db(connection=conn)
        prepare_catalog(conn)
        conn.execute("DELETE FROM agenda_demo")
        conn.execute("INSERT INTO agenda_demo (dia) VALUES (?)", (today,))


def reset_hosted_database():
    with closing(get_db()) as conn, conn:
        begin_write(conn)
        init_db(force_recreate=True, connection=conn)
        prepare_catalog(conn)
        conn.execute("DELETE FROM agenda_demo")
        conn.execute("INSERT INTO agenda_demo (dia) VALUES (?)", (cinema_now().date().isoformat(),))

def check_and_init_db():
    """Garante que o banco de dados e as tabelas estejam criados ao iniciar o app."""
    if not os.path.exists(DB_PATH):
        print(f"Banco de dados não encontrado em {DB_PATH}. Inicializando schema e seed...")
        init_db(force_recreate=True)
    else:
        # Testa se a tabela eventos existe e tem registros
        try:
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("SELECT COUNT(*) FROM eventos")
            count = cursor.fetchone()[0]
            conn.close()
            if count == 0:
                print("Banco existente vazio. Aplicando seed sem remover o arquivo...")
                init_db(force_recreate=False)
        except Exception as e:
            raise RuntimeError("Não foi possível abrir o banco. O arquivo foi preservado; verifique a conexão e o schema.") from e
