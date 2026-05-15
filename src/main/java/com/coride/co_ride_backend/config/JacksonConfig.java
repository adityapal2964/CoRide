package com.coride.co_ride_backend.config;

import org.locationtech.jts.geom.Point;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.databind.module.SimpleModule;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;

@Configuration
public class JacksonConfig {

    /**
     * Configure Jackson to properly serialize/deserialize JTS geometry types
     * This allows Point and other spatial types to be converted to/from JSON
     */
    @Bean
    public Jackson2ObjectMapperBuilderCustomizer customizer() {
        return builder -> {
            SimpleModule geometryModule = new SimpleModule("GeometryModule");
            geometryModule.addSerializer(Point.class, new PointSerializer());
            geometryModule.addDeserializer(Point.class, new PointDeserializer());

            builder.modules(geometryModule, new JavaTimeModule());
            builder.featuresToDisable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        };
    }
}