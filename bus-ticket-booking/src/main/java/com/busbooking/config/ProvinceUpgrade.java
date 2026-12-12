package com.busbooking.config;

import com.busbooking.model.Route;
import com.busbooking.repository.RouteRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Moves a database made before July 2025's merger (63 provinces) to the 34 provinces and cities, keeping its
 * accounts, trips and bookings. It does nothing on a database that is already up to date.
 */
@Component
@Order(1) // before DataSeeder, which adds the routes that are still missing afterwards
public class ProvinceUpgrade implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(ProvinceUpgrade.class);

    /** A former province, or a town the sample data used as a city, and the province or city it is part of now. */
    static final Map<String, String> NOW_PART_OF = Map.ofEntries(
            Map.entry("Hà Giang", "Tuyên Quang"),
            Map.entry("Yên Bái", "Lào Cai"),
            Map.entry("Sa Pa", "Lào Cai"),
            Map.entry("Bắc Kạn", "Thái Nguyên"),
            Map.entry("Hòa Bình", "Phú Thọ"),
            Map.entry("Vĩnh Phúc", "Phú Thọ"),
            Map.entry("Bắc Giang", "Bắc Ninh"),
            Map.entry("Thái Bình", "Hưng Yên"),
            Map.entry("Hải Dương", "Hải Phòng"),
            Map.entry("Hà Nam", "Ninh Bình"),
            Map.entry("Nam Định", "Ninh Bình"),
            Map.entry("Hạ Long", "Quảng Ninh"),
            Map.entry("Vinh", "Nghệ An"),
            Map.entry("Quảng Bình", "Quảng Trị"),
            Map.entry("Đồng Hới", "Quảng Trị"),
            Map.entry("Quảng Nam", "Đà Nẵng"),
            Map.entry("Hội An", "Đà Nẵng"),
            Map.entry("Kon Tum", "Quảng Ngãi"),
            Map.entry("Bình Định", "Gia Lai"),
            Map.entry("Quy Nhơn", "Gia Lai"),
            Map.entry("Pleiku", "Gia Lai"),
            Map.entry("Ninh Thuận", "Khánh Hòa"),
            Map.entry("Nha Trang", "Khánh Hòa"),
            Map.entry("Đắk Nông", "Lâm Đồng"),
            Map.entry("Bình Thuận", "Lâm Đồng"),
            Map.entry("Phan Thiết", "Lâm Đồng"),
            Map.entry("Đà Lạt", "Lâm Đồng"),
            Map.entry("Phú Yên", "Đắk Lắk"),
            Map.entry("Buôn Ma Thuột", "Đắk Lắk"),
            Map.entry("Bà Rịa - Vũng Tàu", DataSeeder.HCMC),
            Map.entry("Vũng Tàu", DataSeeder.HCMC),
            Map.entry("Bình Dương", DataSeeder.HCMC),
            Map.entry("Bình Phước", "Đồng Nai"),
            Map.entry("Long An", "Tây Ninh"),
            Map.entry("Sóc Trăng", "Cần Thơ"),
            Map.entry("Hậu Giang", "Cần Thơ"),
            Map.entry("Bến Tre", "Vĩnh Long"),
            Map.entry("Trà Vinh", "Vĩnh Long"),
            Map.entry("Tiền Giang", "Đồng Tháp"),
            Map.entry("Bạc Liêu", "Cà Mau"),
            Map.entry("Kiên Giang", "An Giang"),
            Map.entry("Rạch Giá", "An Giang"),
            Map.entry("Châu Đốc", "An Giang"));

    private final RouteRepository routes;
    private final JdbcTemplate jdbc;

    public ProvinceUpgrade(RouteRepository routes, JdbcTemplate jdbc) {
        this.routes = routes;
        this.jdbc = jdbc;
    }

    @Override
    public void run(String... args) {
        dropCityPairKey();
        moveRoutes();
    }

    /**
     * Routes used to be unique per pair of cities. Two towns can now be in the same province, so the stations are
     * part of the key too. Hibernate adds the new key but leaves the old one, which would reject the second route.
     */
    private void dropCityPairKey() {
        List<String> old = jdbc.queryForList("""
                SELECT tc.constraint_name
                FROM information_schema.table_constraints tc
                JOIN information_schema.key_column_usage k
                  ON k.constraint_schema = tc.constraint_schema AND k.constraint_name = tc.constraint_name
                     AND k.table_name = tc.table_name
                WHERE tc.constraint_type = 'UNIQUE' AND LOWER(tc.table_name) = 'routes' AND tc.table_schema = SCHEMA()
                GROUP BY tc.constraint_name
                HAVING COUNT(*) = 2 AND SUM(CASE WHEN LOWER(k.column_name) IN ('origin', 'destination') THEN 1 ELSE 0 END) = 2
                """, String.class);
        for (String name : old) {
            jdbc.execute("ALTER TABLE routes DROP CONSTRAINT " + name);
            log.info("Removed the old one-route-per-city-pair key {}", name);
        }
    }

    /**
     * Renames routes to the new provinces. A route that now starts and ends in the same one is retired instead: it
     * keeps its old names, so tickets already sold on it still read correctly.
     */
    private void moveRoutes() {
        List<Route> all = routes.findAll(Sort.by("id"));
        Set<String> taken = new HashSet<>();
        List<Route> outdated = new ArrayList<>();
        for (Route r : all) {
            if (NOW_PART_OF.containsKey(r.getOrigin()) || NOW_PART_OF.containsKey(r.getDestination())) outdated.add(r);
            else taken.add(key(r.getOrigin(), r.getDestination(), r));
        }

        int renamed = 0;
        int retired = 0;
        for (Route r : outdated) {
            String origin = NOW_PART_OF.getOrDefault(r.getOrigin(), r.getOrigin());
            String destination = NOW_PART_OF.getOrDefault(r.getDestination(), r.getDestination());
            if (!origin.equals(destination) && taken.add(key(origin, destination, r))) {
                r.setOrigin(origin);
                r.setDestination(destination);
                renamed++;
            } else if (r.isActive()) {
                r.setActive(false);
                r.setPopular(false);
                retired++;
            } else {
                continue;
            }
            routes.save(r);
        }
        if (renamed + retired > 0) {
            log.info("Moved to the 34 provinces: {} route(s) renamed, {} retired", renamed, retired);
        }
    }

    private static String key(String origin, String destination, Route r) {
        return String.join("|", origin, destination, r.getOriginStation(), r.getDestinationStation()).toLowerCase();
    }
}
