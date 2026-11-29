
package com.fieldops.controller;

import com.fieldops.entity.Photo;
import com.fieldops.service.PhotoService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import org.springframework.http.MediaType;

import java.util.List;

@RestController
@RequestMapping("/api/photos")
public class PhotoController {

  private final PhotoService photoService;

  public PhotoController(PhotoService photoService) {
    this.photoService = photoService;
  }

  // Upload a photo
  @PostMapping("/upload")
  @ResponseStatus(HttpStatus.CREATED)
  public Photo uploadPhoto(
      @RequestParam("id") String id,
      @RequestParam("inspectionId") String inspectionId,
      @RequestParam("workOrderId") String workOrderId,
      @RequestParam("file") MultipartFile file) {

    return photoService.uploadPhoto(
        id,
        inspectionId,
        workOrderId,
        file);
  }

  // Get all photos associated with an inspection
  @GetMapping("/inspection/{inspectionId}")
  @PreAuthorize("hasRole('SUPERVISOR')")
  public List<Photo> getPhotosByInspection(
      @PathVariable String inspectionId) {

    return photoService.getPhotosByInspection(inspectionId);
  }

  @GetMapping("/view/{id}")
  @PreAuthorize("hasRole('SUPERVISOR')")
  public ResponseEntity<byte[]> viewPhoto(@PathVariable String id) {

    Photo photo = photoService.getPhotoById(id);
    byte[] image = photoService.getPhotoFile(id);

    return ResponseEntity.ok()
        .contentType(MediaType.parseMediaType(photo.getContentType()))
        .body(image);
  }
}
