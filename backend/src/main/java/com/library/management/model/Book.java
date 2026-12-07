package com.library.management.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

/** A catalogue title. Author is stored as searchable text (no separate Author entity). */
@Entity
@Table(name = "books")
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "book_id")
    private Long bookId;

    @NotBlank(message = "ISBN is required")
    @Pattern(regexp = "^[0-9]{10}([0-9]{3})?$", message = "ISBN must be 10 or 13 digits")
    @Column(nullable = false, unique = true, length = 20)
    private String isbn;

    @NotBlank(message = "Title is required")
    @Size(max = 200, message = "Title must be at most 200 characters")
    @Column(nullable = false, length = 200)
    private String title;

    @NotBlank(message = "Author name is required")
    @Size(max = 200, message = "Author name must be at most 200 characters")
    @Column(name = "author_name", nullable = false, length = 200)
    private String authorName;

    @Size(max = 150, message = "Publisher must be at most 150 characters")
    @Column(length = 150)
    private String publisher;

    @Size(max = 100, message = "Category must be at most 100 characters")
    @Column(length = 100)
    private String category;

    @Min(value = 1450, message = "Publication year must be 1450 or later")
    @Max(value = 2100, message = "Publication year must be 2100 or earlier")
    @Column(name = "publication_year")
    private Integer publicationYear;

    public Long getBookId() { return bookId; }
    public void setBookId(Long bookId) { this.bookId = bookId; }
    public String getIsbn() { return isbn; }
    public void setIsbn(String isbn) { this.isbn = isbn; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getAuthorName() { return authorName; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }
    public String getPublisher() { return publisher; }
    public void setPublisher(String publisher) { this.publisher = publisher; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public Integer getPublicationYear() { return publicationYear; }
    public void setPublicationYear(Integer publicationYear) { this.publicationYear = publicationYear; }
}
