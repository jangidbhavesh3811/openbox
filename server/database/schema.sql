-- OpenBox schema (PostgreSQL / NeonDB)
-- Entities: User, Files, File_Metadata, Folders, File_Share
-- Note: "user" is a reserved word in PostgreSQL, so the User table is named "users".

DROP TABLE IF EXISTS file_share    CASCADE;
DROP TABLE IF EXISTS file_metadata CASCADE;
DROP TABLE IF EXISTS files         CASCADE;
DROP TABLE IF EXISTS folders       CASCADE;
DROP TABLE IF EXISTS users         CASCADE;

-- USER
CREATE TABLE users (
    user_id        SERIAL       PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    email          VARCHAR(255) NOT NULL UNIQUE,
    password_hash  VARCHAR(255) NOT NULL,           -- bcrypt hash, never plain text
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- FOLDERS (self-referencing: a folder can contain child folders)
CREATE TABLE folders (
    folder_id         SERIAL       PRIMARY KEY,
    user_id           INT          NOT NULL REFERENCES users(user_id)     ON DELETE CASCADE,
    parent_folder_id  INT                   REFERENCES folders(folder_id) ON DELETE CASCADE,  -- NULL = root level
    folder_name       VARCHAR(255) NOT NULL,
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CHECK (parent_folder_id IS NULL OR parent_folder_id <> folder_id)
);
-- No duplicate folder names inside the same parent (root level handled separately because NULLs are distinct)
CREATE UNIQUE INDEX uq_folder_name_in_parent ON folders (user_id, parent_folder_id, folder_name) WHERE parent_folder_id IS NOT NULL;
CREATE UNIQUE INDEX uq_folder_name_at_root   ON folders (user_id, folder_name)                   WHERE parent_folder_id IS NULL;

-- FILES (holds the actual content; list queries must NOT select file_data)
CREATE TABLE files (
    file_id     SERIAL       PRIMARY KEY,
    user_id     INT          NOT NULL REFERENCES users(user_id)     ON DELETE CASCADE,
    folder_id   INT                   REFERENCES folders(folder_id) ON DELETE CASCADE,        -- NULL = root level
    file_name   VARCHAR(255) NOT NULL,
    file_data   BYTEA        NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- FILE_METADATA (one record per file)
CREATE TABLE file_metadata (
    metadata_id     SERIAL       PRIMARY KEY,
    file_id         INT          NOT NULL UNIQUE REFERENCES files(file_id) ON DELETE CASCADE,
    mime_type       VARCHAR(150) NOT NULL,
    file_size       BIGINT       NOT NULL CHECK (file_size >= 0),   -- bytes
    file_extension  VARCHAR(20),
    uploaded_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    last_modified   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- FILE_SHARE (associative entity between files and users)
CREATE TABLE file_share (
    share_id      SERIAL      PRIMARY KEY,
    file_id       INT         NOT NULL REFERENCES files(file_id) ON DELETE CASCADE,
    owner_id      INT         NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    recipient_id  INT         NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    permission    VARCHAR(10) NOT NULL DEFAULT 'view' CHECK (permission IN ('view', 'download', 'edit')),
    shared_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (file_id, recipient_id),
    CHECK (owner_id <> recipient_id)
);

-- Indexes for common lookups
CREATE INDEX idx_files_user      ON files (user_id);
CREATE INDEX idx_files_folder    ON files (folder_id);
CREATE INDEX idx_folders_user    ON folders (user_id);
CREATE INDEX idx_folders_parent  ON folders (parent_folder_id);
CREATE INDEX idx_share_recipient ON file_share (recipient_id);
CREATE INDEX idx_share_owner     ON file_share (owner_id);
