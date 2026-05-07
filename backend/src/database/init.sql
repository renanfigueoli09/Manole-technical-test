
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'task_status_enum') THEN
    CREATE TYPE task_status_enum AS ENUM ('pendente', 'em andamento', 'concluída');
  END IF;
END$$;
