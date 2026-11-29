
package com.fieldops.controller;

import com.fieldops.entity.Inspection;
import com.fieldops.service.InspectionService;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inspections")
public class InspectionController {

  private final InspectionService inspectionService;

  public InspectionController(InspectionService inspectionService) {
    this.inspectionService = inspectionService;
  }

  // Get all inspections
  @GetMapping
  @PreAuthorize("hasRole('SUPERVISOR')")
  public List<Inspection> getAllInspections() {
    return inspectionService.getAllInspections();
  }

  // Get inspection by ID
  @GetMapping("/{id}")
  public Inspection getInspectionById(@PathVariable String id) {
    return inspectionService.getInspectionById(id);
  }

  // Get inspection associated with a work order
  @GetMapping("/work-order/{workOrderId}")
  public Inspection getInspectionByWorkOrderId(
      @PathVariable String workOrderId) {
    return inspectionService.getInspectionByWorkOrderId(workOrderId);
  }

  // Create or update an inspection
  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Inspection saveInspection(@RequestBody Inspection inspection) {
    return inspectionService.saveInspection(inspection);
  }

  @PreAuthorize("hasRole('SUPERVISOR')")
  @PutMapping("/{id}/review")
  public Inspection reviewInspection(
      @PathVariable String id,
      @RequestParam String decision) {

    return inspectionService.reviewInspection(id, decision);
  }
}
