
package com.fieldops.repository;

import com.fieldops.entity.Photo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PhotoRepository extends JpaRepository<Photo, String> {

  List<Photo> findByInspectionId(String inspectionId);

  List<Photo> findByWorkOrderId(String workOrderId);
}
