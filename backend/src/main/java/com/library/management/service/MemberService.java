package com.library.management.service;

import com.library.management.exception.BusinessRuleException;
import com.library.management.exception.ResourceNotFoundException;
import com.library.management.model.LoanStatus;
import com.library.management.model.Member;
import com.library.management.model.MemberStatus;
import com.library.management.repository.LoanRepository;
import com.library.management.repository.MemberRepository;
import com.library.management.repository.ReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class MemberService {

    private final MemberRepository memberRepository;
    private final LoanRepository loanRepository;
    private final ReservationRepository reservationRepository;

    public MemberService(MemberRepository memberRepository, LoanRepository loanRepository,
                         ReservationRepository reservationRepository) {
        this.memberRepository = memberRepository;
        this.loanRepository = loanRepository;
        this.reservationRepository = reservationRepository;
    }

    @Transactional(readOnly = true)
    public List<Member> findAll(String search, MemberStatus status) {
        String q = (search == null || search.isBlank()) ? null : search.trim();
        return memberRepository.search(q, status);
    }

    @Transactional(readOnly = true)
    public Member findById(Long id) {
        return memberRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Member", id));
    }

    public Member create(Member member) {
        if (memberRepository.existsByMembershipNumber(member.getMembershipNumber())) {
            throw new BusinessRuleException("Membership number " + member.getMembershipNumber() + " is already in use");
        }
        if (memberRepository.existsByEmailIgnoreCase(member.getEmail())) {
            throw new BusinessRuleException("Email " + member.getEmail() + " is already registered");
        }
        member.setMemberId(null);
        return memberRepository.save(member);
    }

    public Member update(Long id, Member data) {
        Member member = findById(id);
        if (memberRepository.existsByMembershipNumberAndMemberIdNot(data.getMembershipNumber(), id)) {
            throw new BusinessRuleException("Membership number " + data.getMembershipNumber() + " is already in use");
        }
        if (memberRepository.existsByEmailIgnoreCaseAndMemberIdNot(data.getEmail(), id)) {
            throw new BusinessRuleException("Email " + data.getEmail() + " is already registered");
        }
        member.setMembershipNumber(data.getMembershipNumber());
        member.setFullName(data.getFullName());
        member.setEmail(data.getEmail());
        member.setPhone(data.getPhone());
        member.setJoinDate(data.getJoinDate());
        member.setMemberStatus(data.getMemberStatus());
        return member;
    }

    /** Status management: activate, deactivate or suspend a member. */
    public Member changeStatus(Long id, MemberStatus status) {
        Member member = findById(id);
        member.setMemberStatus(status);
        return member;
    }

    /** Members with history cannot be deleted (history must be kept); deactivate them instead. */
    public void delete(Long id) {
        Member member = findById(id);
        if (loanRepository.existsByMember_MemberIdAndLoanStatusNot(id, LoanStatus.RETURNED)) {
            throw new BusinessRuleException("Member has books on loan. Return them first.");
        }
        if (loanRepository.existsByMember_MemberId(id) || reservationRepository.existsByMember_MemberId(id)) {
            throw new BusinessRuleException("Member has loan/reservation history. Set status to INACTIVE instead of deleting.");
        }
        memberRepository.delete(member);
    }
}
