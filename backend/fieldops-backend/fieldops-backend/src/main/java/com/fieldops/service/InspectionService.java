
package com.fieldops.service;

import com.fieldops.entity.Inspection;
import com.fieldops.repository.InspectionRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class InspectionService {

  private final InspectionRepository inspectionRepository;

  public InspectionService(InspectionRepository inspectionRepository) {
    this.inspectionRepository = inspectionRepository;
  }

  public List<Inspection> getAllInspections() {
    return inspectionRepository.findAll();
  }

  public Inspection getInspectionById(String id) {
    return inspectionRepository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "Inspection not found: " + id));
  }

  public Inspection getInspectionByWorkOrderId(String workOrderId) {
    return inspectionRepository.findByWorkOrderId(workOrderId)
        .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "Inspection not found for work order: " + workOrderId));
  }

  public Inspection saveInspection(Inspection inspection) {
    return inspectionRepository.save(inspection);
  }

  public Inspection reviewInspection(String id, String decision) {

    Inspection inspection = getInspectionById(id);

    if (!"SUBMITTED".equals(inspection.getStatus())) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Only submitted inspections can be reviewed");
    }

    if (!decision.equals("APPROVED") && !decision.equals("REJECTED")) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Decision must be APPROVED or REJECTED");
    }

    inspection.setStatus(decision);
    inspection.setUpdatedAt(LocalDateTime.now());

    return inspectionRepository.save(inspection);
  }

}
