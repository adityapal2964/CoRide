package com.coride.co_ride_backend.config;

import java.io.IOException;

import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.JsonNode;

public class PointDeserializer extends JsonDeserializer<Point> {

	private static final int WGS84_SRID = 4326;
	private static final GeometryFactory GEOMETRY_FACTORY =
			new GeometryFactory(new PrecisionModel(), WGS84_SRID);

	@Override
	public Point deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
		JsonNode node = p.getCodec().readTree(p);
		if (node == null || node.isNull()) {
			return null;
		}

		Double x = node.hasNonNull("x") ? node.get("x").asDouble() : null;
		Double y = node.hasNonNull("y") ? node.get("y").asDouble() : null;

		if ((x == null || y == null) && node.has("coordinates") && node.get("coordinates").isArray()) {
			JsonNode coords = node.get("coordinates");
			if (coords.size() >= 2) {
				x = coords.get(0).asDouble();
				y = coords.get(1).asDouble();
			}
		}

		if (x == null || y == null) {
			return null;
		}

		Point point = GEOMETRY_FACTORY.createPoint(new Coordinate(x, y));
		point.setSRID(WGS84_SRID);
		return point;
	}
}

