package com.library.management.repository;

import com.library.management.model.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BookRepository extends JpaRepository<Book, Long> {

    /** Searches title, author, ISBN and category (case-insensitive). */
    @Query("""
            SELECT b FROM Book b
            WHERE LOWER(b.title) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(b.authorName) LIKE LOWER(CONCAT('%', :q, '%'))
               OR b.isbn LIKE CONCAT('%', :q, '%')
               OR LOWER(b.category) LIKE LOWER(CONCAT('%', :q, '%'))
            ORDER BY b.title""")
    List<Book> search(@Param("q") String q);

    List<Book> findAllByOrderByTitleAsc();

    boolean existsByIsbn(String isbn);

    boolean existsByIsbnAndBookIdNot(String isbn, Long bookId);
}
