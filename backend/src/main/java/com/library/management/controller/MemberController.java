package com.library.management.controller;

import com.library.management.model.Member;
import com.library.management.model.MemberStatus;
import com.library.management.service.MemberService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/members")
public class MemberController {

    private final MemberService service;

    public MemberController(MemberService service) { this.service = service; }

    /** GET /api/members?search=priya&status=ACTIVE */
    @GetMapping
    public List<Member> getAll(@RequestParam(required = false) String search,
                               @RequestParam(required = false) MemberStatus status) {
        return service.findAll(search, status);
    }

    @GetMapping("/{id}")
    public Member getById(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<Member> create(@Valid @RequestBody Member member) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(member));
    }

    @PutMapping("/{id}")
    public Member update(@PathVariable Long id, @Valid @RequestBody Member member) { return service.update(id, member); }

    /** PATCH /api/members/{id}/status?value=INACTIVE */
    @PatchMapping("/{id}/status")
    public Member changeStatus(@PathVariable Long id, @RequestParam("value") MemberStatus status) {
        return service.changeStatus(id, status);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
