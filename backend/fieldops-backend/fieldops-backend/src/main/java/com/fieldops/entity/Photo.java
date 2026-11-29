
package com.fieldops.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Column;

import java.time.LocalDateTime;

@Entity
@Table(name = "photos")
public class Photo {

  @Id
  private String id;

  @Column(nullable = false)
  private String inspectionId;

  @Column(nullable = false)
  private String workOrderId;

  private String fileName;

  private String contentType;

  private LocalDateTime uploadedAt;

  public Photo() {
  }

  public Photo(
      String id,
      String inspectionId,
      String workOrderId,
      String fileName,
      String contentType,
      LocalDateTime uploadedAt) {
    this.id = id;
    this.inspectionId = inspectionId;
    this.workOrderId = workOrderId;
    this.fileName = fileName;
    this.contentType = contentType;
    this.uploadedAt = uploadedAt;
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getInspectionId() {
    return inspectionId;
  }

  public void setInspectionId(String inspectionId) {
    this.inspectionId = inspectionId;
  }

  public String getWorkOrderId() {
    return workOrderId;
  }

  public void setWorkOrderId(String workOrderId) {
    this.workOrderId = workOrderId;
  }

  public String getFileName() {
    return fileName;
  }

  public void setFileName(String fileName) {
    this.fileName = fileName;
  }

  public String getContentType() {
    return contentType;
  }

  public void setContentType(String contentType) {
    this.contentType = contentType;
  }

  public LocalDateTime getUploadedAt() {
    return uploadedAt;
  }

  public void setUploadedAt(LocalDateTime uploadedAt) {
    this.uploadedAt = uploadedAt;
  }
}
