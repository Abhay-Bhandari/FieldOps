
package com.fieldops.controller;

import com.fieldops.entity.WorkOrder;
import com.fieldops.service.WorkOrderService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/work-orders")
public class WorkOrderController {

    private final WorkOrderService service;

    public WorkOrderController(WorkOrderService service) {
        this.service = service;
    }

    @GetMapping
    public List<WorkOrder> getAllWorkOrders() {
        return service.getAllWorkOrders();
    }

    @GetMapping("/{id}")
    public WorkOrder getWorkOrderById(@PathVariable String id) {
        return service.getWorkOrderById(id);
    }

    @PreAuthorize("hasRole('SUPERVISOR')")
    @PostMapping
    public WorkOrder createWorkOrder(
            @RequestBody WorkOrder workOrder) {
        return service.createWorkOrder(workOrder);
    }
}
