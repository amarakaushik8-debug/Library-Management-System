package com.library.management.exception;

/** Thrown when a request breaks a library rule, e.g. issuing an unavailable copy (HTTP 409). */
public class BusinessRuleException extends RuntimeException {
    public BusinessRuleException(String message) {
        super(message);
    }
}
