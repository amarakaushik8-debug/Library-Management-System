package com.library.management.controller;

import com.library.management.dto.ReservationRequest;
import com.library.management.dto.ReservationUpdateRequest;
import com.library.management.model.Reservation;
import com.library.management.model.ReservationStatus;
import com.library.management.service.ReservationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationService service;

    public ReservationController(ReservationService service) { this.service = service; }

    /** GET /api/reservations?status=ACTIVE&memberId=1&bookId=4 */
    @GetMapping
    public List<Reservation> getAll(@RequestParam(required = false) ReservationStatus status,
                                    @RequestParam(required = false) Long memberId,
                                    @RequestParam(required = false) Long bookId) {
        return service.findAll(status, memberId, bookId);
    }

    @GetMapping("/{id}")
    public Reservation getById(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<Reservation> create(@Valid @RequestBody ReservationRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req));
    }

    @PutMapping("/{id}")
    public Reservation update(@PathVariable Long id, @Valid @RequestBody ReservationUpdateRequest req) {
        return service.update(id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
