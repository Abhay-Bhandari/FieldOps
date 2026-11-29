
package com.fieldops.service;

import com.fieldops.entity.WorkOrder;
import com.fieldops.repository.WorkOrderRepository;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class WorkOrderService {

  private final WorkOrderRepository repository;

  public WorkOrderService(WorkOrderRepository repository) {
    this.repository = repository;
  }

  public List<WorkOrder> getAllWorkOrders() {
    return repository.findAll();
  }

  public WorkOrder getWorkOrderById(String id) {
    return repository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "Work order not found: " + id));
  }

  public WorkOrder createWorkOrder(WorkOrder workOrder) {
    if (repository.existsById(workOrder.getId())) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT,
          "Work order already exists");
    }

    return repository.save(workOrder);
  }
}
