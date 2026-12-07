-- =====================================================================
-- Library Catalog, Membership and Lending System - MySQL schema
-- Engine: InnoDB | Charset: utf8mb4
-- Run:  mysql -u root -p < database/schema.sql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS library_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE library_db;

DROP TABLE IF EXISTS reservations;
DROP TABLE IF EXISTS loans;
DROP TABLE IF EXISTS book_copies;
DROP TABLE IF EXISTS members;
DROP TABLE IF EXISTS books;

-- ---------------------------------------------------------------------
-- BOOK: one catalogue title. Author stored as searchable text.
-- ---------------------------------------------------------------------
CREATE TABLE books (
    book_id          BIGINT       NOT NULL AUTO_INCREMENT,
    isbn             VARCHAR(20)  NOT NULL,
    title            VARCHAR(200) NOT NULL,
    author_name      VARCHAR(200) NOT NULL,
    publisher        VARCHAR(150),
    category         VARCHAR(100),
    publication_year INT,
    PRIMARY KEY (book_id),
    CONSTRAINT uk_books_isbn UNIQUE (isbn),
    INDEX idx_books_title (title),
    INDEX idx_books_author (author_name)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- MEMBER: library member. Status: ACTIVE | INACTIVE | SUSPENDED
-- ---------------------------------------------------------------------
CREATE TABLE members (
    member_id         BIGINT       NOT NULL AUTO_INCREMENT,
    membership_number VARCHAR(20)  NOT NULL,
    full_name         VARCHAR(150) NOT NULL,
    email             VARCHAR(150) NOT NULL,
    phone             VARCHAR(15),
    join_date         DATE         NOT NULL,
    member_status     VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
    PRIMARY KEY (member_id),
    CONSTRAINT uk_members_number UNIQUE (membership_number),
    CONSTRAINT uk_members_email UNIQUE (email)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- BOOK_COPY: a physical copy of a book.
-- Status: AVAILABLE | ISSUED | MAINTENANCE | LOST
-- ---------------------------------------------------------------------
CREATE TABLE book_copies (
    copy_id          BIGINT       NOT NULL AUTO_INCREMENT,
    book_id          BIGINT       NOT NULL,
    accession_number VARCHAR(30)  NOT NULL,
    shelf_location   VARCHAR(50),
    copy_status      VARCHAR(20)  NOT NULL DEFAULT 'AVAILABLE',
    condition_notes  VARCHAR(500),
    PRIMARY KEY (copy_id),
    CONSTRAINT uk_copies_accession UNIQUE (accession_number),
    CONSTRAINT fk_copies_book FOREIGN KEY (book_id) REFERENCES books (book_id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- LOAN: one copy issued to one member.
-- Status: ACTIVE | OVERDUE | RETURNED
-- active_copy_id is a generated column that holds copy_id only while the
-- loan is not returned; its UNIQUE key makes it impossible (at DB level)
-- to have two open loans for the same copy.
-- ---------------------------------------------------------------------
CREATE TABLE loans (
    loan_id        BIGINT      NOT NULL AUTO_INCREMENT,
    loan_number    VARCHAR(30) NOT NULL,
    copy_id        BIGINT      NOT NULL,
    member_id      BIGINT      NOT NULL,
    issue_date     DATE        NOT NULL,
    due_date       DATE        NOT NULL,
    return_date    DATE,
    loan_status    VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    active_copy_id BIGINT GENERATED ALWAYS AS (IF(loan_status <> 'RETURNED', copy_id, NULL)) STORED,
    PRIMARY KEY (loan_id),
    CONSTRAINT uk_loans_number UNIQUE (loan_number),
    CONSTRAINT uk_loans_active_copy UNIQUE (active_copy_id),
    CONSTRAINT fk_loans_copy FOREIGN KEY (copy_id) REFERENCES book_copies (copy_id),
    CONSTRAINT fk_loans_member FOREIGN KEY (member_id) REFERENCES members (member_id),
    CONSTRAINT chk_loans_dates CHECK (due_date >= issue_date)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- RESERVATION: a member reserves a book title.
-- Status: ACTIVE | FULFILLED | CANCELLED | EXPIRED
-- active_key enforces "one ACTIVE reservation per member per title".
-- ---------------------------------------------------------------------
CREATE TABLE reservations (
    reservation_id     BIGINT      NOT NULL AUTO_INCREMENT,
    book_id            BIGINT      NOT NULL,
    member_id          BIGINT      NOT NULL,
    reservation_date   DATE        NOT NULL,
    expiry_date        DATE        NOT NULL,
    reservation_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    active_key         VARCHAR(50) GENERATED ALWAYS AS
                       (IF(reservation_status = 'ACTIVE', CONCAT(member_id, '-', book_id), NULL)) STORED,
    PRIMARY KEY (reservation_id),
    CONSTRAINT uk_reservations_active UNIQUE (active_key),
    CONSTRAINT fk_reservations_book FOREIGN KEY (book_id) REFERENCES books (book_id),
    CONSTRAINT fk_reservations_member FOREIGN KEY (member_id) REFERENCES members (member_id),
    CONSTRAINT chk_reservations_dates CHECK (expiry_date >= reservation_date)
) ENGINE = InnoDB;
