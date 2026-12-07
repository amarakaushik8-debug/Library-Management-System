package com.library.management.model;

import jakarta.persistence.*;

/** A physical copy of a book. Many copies belong to one book. */
@Entity
@Table(name = "book_copies")
public class BookCopy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "copy_id")
    private Long copyId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @Column(name = "accession_number", nullable = false, unique = true, length = 30)
    private String accessionNumber;

    @Column(name = "shelf_location", length = 50)
    private String shelfLocation;

    @Enumerated(EnumType.STRING)
    @Column(name = "copy_status", nullable = false, length = 20)
    private CopyStatus copyStatus = CopyStatus.AVAILABLE;

    @Column(name = "condition_notes", length = 500)
    private String conditionNotes;

    public Long getCopyId() { return copyId; }
    public void setCopyId(Long copyId) { this.copyId = copyId; }
    public Book getBook() { return book; }
    public void setBook(Book book) { this.book = book; }
    public String getAccessionNumber() { return accessionNumber; }
    public void setAccessionNumber(String accessionNumber) { this.accessionNumber = accessionNumber; }
    public String getShelfLocation() { return shelfLocation; }
    public void setShelfLocation(String shelfLocation) { this.shelfLocation = shelfLocation; }
    public CopyStatus getCopyStatus() { return copyStatus; }
    public void setCopyStatus(CopyStatus copyStatus) { this.copyStatus = copyStatus; }
    public String getConditionNotes() { return conditionNotes; }
    public void setConditionNotes(String conditionNotes) { this.conditionNotes = conditionNotes; }
}
