-- Sample data for demo/testing. Run AFTER schema.sql:
--   mysql -u root -p library_db < database/sample-data.sql
USE library_db;

INSERT INTO books (isbn, title, author_name, publisher, category, publication_year) VALUES
('9780132350884', 'Clean Code', 'Robert C. Martin', 'Prentice Hall', 'Software Engineering', 2008),
('9780134685991', 'Effective Java', 'Joshua Bloch', 'Addison-Wesley', 'Programming', 2018),
('9780596007126', 'Head First Design Patterns', 'Eric Freeman, Elisabeth Robson', 'O''Reilly Media', 'Software Engineering', 2004),
('9780262033848', 'Introduction to Algorithms', 'Thomas H. Cormen', 'MIT Press', 'Computer Science', 2009),
('9780061120084', 'To Kill a Mockingbird', 'Harper Lee', 'Harper Perennial', 'Fiction', 1960);

INSERT INTO members (membership_number, full_name, email, phone, join_date, member_status) VALUES
('MEM-1001', 'Aarav Sharma', 'aarav.sharma@example.com', '9876543210', '2026-01-10', 'ACTIVE'),
('MEM-1002', 'Priya Nair', 'priya.nair@example.com', '9876543211', '2026-02-15', 'ACTIVE'),
('MEM-1003', 'Rohan Gupta', 'rohan.gupta@example.com', '9876543212', '2026-03-20', 'SUSPENDED'),
('MEM-1004', 'Sneha Iyer', 'sneha.iyer@example.com', '9876543213', '2026-04-05', 'INACTIVE');

INSERT INTO book_copies (book_id, accession_number, shelf_location, copy_status, condition_notes) VALUES
(1, 'ACC-0001', 'A1-01', 'ISSUED', 'Good'),
(1, 'ACC-0002', 'A1-01', 'AVAILABLE', 'Good'),
(2, 'ACC-0003', 'A1-02', 'ISSUED', 'Minor wear'),
(2, 'ACC-0004', 'A1-02', 'AVAILABLE', 'Good'),
(3, 'ACC-0005', 'B2-01', 'AVAILABLE', 'New'),
(4, 'ACC-0006', 'C3-04', 'MAINTENANCE', 'Spine damaged'),
(5, 'ACC-0007', 'F1-10', 'AVAILABLE', 'Good');

-- One normal active loan and one overdue loan (relative to the current date)
INSERT INTO loans (loan_number, copy_id, member_id, issue_date, due_date, return_date, loan_status) VALUES
('LN-SAMPLE-0001', 1, 1, CURDATE() - INTERVAL 3 DAY, CURDATE() + INTERVAL 11 DAY, NULL, 'ACTIVE'),
('LN-SAMPLE-0002', 3, 2, CURDATE() - INTERVAL 20 DAY, CURDATE() - INTERVAL 6 DAY, NULL, 'OVERDUE'),
('LN-SAMPLE-0003', 5, 1, CURDATE() - INTERVAL 30 DAY, CURDATE() - INTERVAL 16 DAY, CURDATE() - INTERVAL 18 DAY, 'RETURNED');

-- Copy 6 (title 4) is in maintenance, so title 4 has no available copy: reserve it
INSERT INTO reservations (book_id, member_id, reservation_date, expiry_date, reservation_status) VALUES
(4, 2, CURDATE(), CURDATE() + INTERVAL 7 DAY, 'ACTIVE');
