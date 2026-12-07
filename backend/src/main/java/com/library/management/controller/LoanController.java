package com.library.management.controller;

import com.library.management.dto.LoanRequest;
import com.library.management.dto.LoanUpdateRequest;
import com.library.management.dto.ReturnRequest;
import com.library.management.model.Loan;
import com.library.management.model.LoanStatus;
import com.library.management.service.LoanService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loans")
public class LoanController {

    private final LoanService service;

    public LoanController(LoanService service) { this.service = service; }

    /** GET /api/loans?status=ACTIVE&memberId=1&copyId=2 (member loan history = ?memberId=) */
    @GetMapping
    public List<Loan> getAll(@RequestParam(required = false) LoanStatus status,
                             @RequestParam(required = false) Long memberId,
                             @RequestParam(required = false) Long copyId) {
        return service.findAll(status, memberId, copyId);
    }

    /** Loans not yet returned (ACTIVE + OVERDUE) - used by the Return Books page. */
    @GetMapping("/open")
    public List<Loan> getOpen() { return service.findOpen(); }

    @GetMapping("/overdue")
    public List<Loan> getOverdue() { return service.findOverdue(); }

    @GetMapping("/{id}")
    public Loan getById(@PathVariable Long id) { return service.findById(id); }

    /** POST /api/loans = issue a book copy to a member. */
    @PostMapping
    public ResponseEntity<Loan> issue(@Valid @RequestBody LoanRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.issue(req));
    }

    /** POST /api/loans/{id}/return  body: {"damaged": false, "conditionNotes": "..."} */
    @PostMapping("/{id}/return")
    public Loan returnLoan(@PathVariable Long id, @Valid @RequestBody(required = false) ReturnRequest req) {
        return service.returnLoan(id, req);
    }

    /** PUT /api/loans/{id} = change due date (renew). */
    @PutMapping("/{id}")
    public Loan update(@PathVariable Long id, @Valid @RequestBody LoanUpdateRequest req) { return service.update(id, req); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
