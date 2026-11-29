
package com.fieldops.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "inspections")
public class Inspection {

  @Id
  private String id;

  @Column(nullable = false)
  private String workOrderId;

  @Lob
  @Column(columnDefinition = "LONGTEXT")
  private String answers;

  @Lob
  private String comments;

  private String status;

  private LocalDateTime updatedAt;

  public Inspection() {
  }

  public Inspection(
      String id,
      String workOrderId,
      String answers,
      String comments,
      String status,
      LocalDateTime updatedAt) {
    this.id = id;
    this.workOrderId = workOrderId;
    this.answers = answers;
    this.comments = comments;
    this.status = status;
    this.updatedAt = updatedAt;
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getWorkOrderId() {
    return workOrderId;
  }

  public void setWorkOrderId(String workOrderId) {
    this.workOrderId = workOrderId;
  }

  public String getAnswers() {
    return answers;
  }

  public void setAnswers(String answers) {
    this.answers = answers;
  }

  public String getComments() {
    return comments;
  }

  public void setComments(String comments) {
    this.comments = comments;
  }

  public String getStatus() {
    return status;
  }

  public void setStatus(String status) {
    this.status = status;
  }

  public LocalDateTime getUpdatedAt() {
    return updatedAt;
  }

  public void setUpdatedAt(LocalDateTime updatedAt) {
    this.updatedAt = updatedAt;
  }
}
