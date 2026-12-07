package com.library.management.repository;

import com.library.management.model.Member;
import com.library.management.model.MemberStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MemberRepository extends JpaRepository<Member, Long> {

    /** Optional text search (name, email, membership number) and optional status filter. */
    @Query("""
            SELECT m FROM Member m
            WHERE (:status IS NULL OR m.memberStatus = :status)
              AND (:q IS NULL
                   OR LOWER(m.fullName) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(m.email) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(m.membershipNumber) LIKE LOWER(CONCAT('%', :q, '%')))
            ORDER BY m.fullName""")
    List<Member> search(@Param("q") String q, @Param("status") MemberStatus status);

    long countByMemberStatus(MemberStatus status);

    boolean existsByMembershipNumber(String membershipNumber);

    boolean existsByMembershipNumberAndMemberIdNot(String membershipNumber, Long memberId);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndMemberIdNot(String email, Long memberId);
}
