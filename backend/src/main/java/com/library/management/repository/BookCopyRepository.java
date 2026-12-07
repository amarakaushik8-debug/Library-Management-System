package com.library.management.repository;

import com.library.management.model.BookCopy;
import com.library.management.model.CopyStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BookCopyRepository extends JpaRepository<BookCopy, Long> {

    /** Optional filters by book and status. */
    @Query("""
            SELECT c FROM BookCopy c
            WHERE (:bookId IS NULL OR c.book.bookId = :bookId)
              AND (:status IS NULL OR c.copyStatus = :status)
            ORDER BY c.accessionNumber""")
    List<BookCopy> search(@Param("bookId") Long bookId, @Param("status") CopyStatus status);

    long countByCopyStatus(CopyStatus status);

    long countByBook_BookIdAndCopyStatus(Long bookId, CopyStatus status);

    boolean existsByBook_BookId(Long bookId);

    boolean existsByAccessionNumber(String accessionNumber);

    boolean existsByAccessionNumberAndCopyIdNot(String accessionNumber, Long copyId);
}
