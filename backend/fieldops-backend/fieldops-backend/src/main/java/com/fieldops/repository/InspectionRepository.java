
package com.fieldops.repository;

import com.fieldops.entity.Inspection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface InspectionRepository extends JpaRepository<Inspection, String> {

  Optional<Inspection> findByWorkOrderId(String workOrderId);
}
