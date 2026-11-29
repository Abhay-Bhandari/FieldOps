
package com.fieldops.service;

import com.fieldops.entity.Photo;
import com.fieldops.repository.PhotoRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PhotoService {

  private final PhotoRepository photoRepository;

  @Value("${fieldops.upload-dir:uploads/photos}")
  private String uploadDirectory;

  public PhotoService(PhotoRepository photoRepository) {
    this.photoRepository = photoRepository;
  }

  public Photo uploadPhoto(
      String id,
      String inspectionId,
      String workOrderId,
      MultipartFile file) {

    if (file == null || file.isEmpty()) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Photo file is required");
    }

    if (file.getContentType() == null ||
        !file.getContentType().startsWith("image/")) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Only image files are allowed");
    }

    if (file.getSize() > 5 * 1024 * 1024) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Photo size must not exceed 5 MB");
    }

    try {
      Path directory = Paths.get(uploadDirectory)
          .toAbsolutePath()
          .normalize();

      Files.createDirectories(directory);

      String safeFileName = java.util.UUID.randomUUID()
          + getFileExtension(file.getOriginalFilename());

      Path filePath = directory.resolve(safeFileName);

      System.out.println("PHOTO UPLOAD DIRECTORY: " + directory);
      System.out.println("PHOTO FILE PATH: " + filePath);

      Files.copy(file.getInputStream(), filePath);

      Photo photo = new Photo(
          id,
          inspectionId,
          workOrderId,
          safeFileName,
          file.getContentType(),
          LocalDateTime.now());

      return photoRepository.save(photo);

    } catch (IOException exception) {
      throw new ResponseStatusException(
          HttpStatus.INTERNAL_SERVER_ERROR,
          "Could not store photo");
    }
  }

  public List<Photo> getPhotosByInspection(String inspectionId) {
    return photoRepository.findByInspectionId(inspectionId);
  }

  private String getFileExtension(String originalFileName) {
    if (originalFileName == null || !originalFileName.contains(".")) {
      return ".jpg";
    }

    return originalFileName.substring(
        originalFileName.lastIndexOf("."));
  }

  public byte[] getPhotoFile(String id) {

    Photo photo = photoRepository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "Photo not found"));

    try {
      Path directory = Paths.get(uploadDirectory)
          .toAbsolutePath()
          .normalize();

      Path filePath = directory.resolve(photo.getFileName())
          .normalize();

      if (!filePath.startsWith(directory) || !Files.exists(filePath)) {
        throw new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "Photo file not found");
      }

      return Files.readAllBytes(filePath);

    } catch (IOException exception) {
      throw new ResponseStatusException(
          HttpStatus.INTERNAL_SERVER_ERROR,
          "Could not read photo");
    }
  }

  public Photo getPhotoById(String id) {
    return photoRepository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "Photo not found"));
  }
}
