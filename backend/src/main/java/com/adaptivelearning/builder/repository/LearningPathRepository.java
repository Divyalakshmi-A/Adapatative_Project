package com.adaptivelearning.builder.repository;

import com.adaptivelearning.builder.entity.LearningPathEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LearningPathRepository extends JpaRepository<LearningPathEntity, Long> {

    Optional<LearningPathEntity> findTopByOrderByIdDesc();
}
