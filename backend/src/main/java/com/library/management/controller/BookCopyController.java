package com.library.management.controller;

import com.library.management.dto.BookCopyRequest;
import com.library.management.model.BookCopy;
import com.library.management.model.CopyStatus;
import com.library.management.service.BookCopyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/book-copies")
public class BookCopyController {

    private final BookCopyService service;

    public BookCopyController(BookCopyService service) { this.service = service; }

    /** GET /api/book-copies?bookId=1&status=AVAILABLE */
    @GetMapping
    public List<BookCopy> getAll(@RequestParam(required = false) Long bookId,
                                 @RequestParam(required = false) CopyStatus status) {
        return service.findAll(bookId, status);
    }

    @GetMapping("/{id}")
    public BookCopy getById(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<BookCopy> create(@Valid @RequestBody BookCopyRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req));
    }

    @PutMapping("/{id}")
    public BookCopy update(@PathVariable Long id, @Valid @RequestBody BookCopyRequest req) { return service.update(id, req); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
