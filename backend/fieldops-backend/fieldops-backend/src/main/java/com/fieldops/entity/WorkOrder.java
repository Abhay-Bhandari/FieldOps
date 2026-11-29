
package com.fieldops.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "work_orders")
public class WorkOrder {

  @Id
  private String id;

  private String title;

  private String location;

  private String priority;

  private String status;

  private String assetId;

  public WorkOrder() {
  }

  public WorkOrder(
      String id,
      String title,
      String location,
      String priority,
      String status,
      String assetId) {
    this.id = id;
    this.title = title;
    this.location = location;
    this.priority = priority;
    this.status = status;
    this.assetId = assetId;
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getTitle() {
    return title;
  }

  public void setTitle(String title) {
    this.title = title;
  }

  public String getLocation() {
    return location;
  }

  public void setLocation(String location) {
    this.location = location;
  }

  public String getPriority() {
    return priority;
  }

  public void setPriority(String priority) {
    this.priority = priority;
  }

  public String getStatus() {
    return status;
  }

  public void setStatus(String status) {
    this.status = status;
  }

  public String getAssetId() {
    return assetId;
  }

  public void setAssetId(String assetId) {
    this.assetId = assetId;
  }
}
