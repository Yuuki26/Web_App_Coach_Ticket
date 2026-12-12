package com.busbooking.config;

import com.busbooking.model.Booking;
import com.busbooking.model.Coach;
import com.busbooking.model.CoachStatus;
import com.busbooking.model.CoachType;
import com.busbooking.model.Operator;
import com.busbooking.model.PaymentMethod;
import com.busbooking.model.PromoCode;
import com.busbooking.model.Route;
import com.busbooking.model.Trip;
import com.busbooking.model.TripStatus;
import com.busbooking.repository.BookingRepository;
import com.busbooking.repository.CoachRepository;
import com.busbooking.repository.OperatorRepository;
import com.busbooking.repository.PromoCodeRepository;
import com.busbooking.repository.RouteRepository;
import com.busbooking.repository.TripRepository;
import com.busbooking.service.PricingService;
import com.busbooking.service.SeatLayout;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;

/**
 * Sample data for coach routes to all 63 provinces and cities of Vietnam: from HCMC in the south, Hà Nội in the
 * north and Đà Nẵng in the centre, plus some direct links between other cities, each in both directions. Operators are fictional; station names, distances and map
 * positions are approximate. Prices are in VND. Runs on every start and only adds what is missing:
 * <ul>
 *   <li>first start (empty database): operators, coaches, routes, promo codes, one sample booking;</li>
 *   <li>every start: sample routes that don't exist yet (with their trips), and trips for any of the coming
 *       days that have none yet.</li>
 * </ul>
 * Riders' bookings are never touched.
 */
@Component
@Order(2)
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    public static final String HCMC = "TP. Hồ Chí Minh";
    private static final String HANOI = "Hà Nội";
    private static final String DA_NANG = "Đà Nẵng";

    private static final String MIEN_DONG = "Bến xe Miền Đông mới";
    private static final String MIEN_TAY = "Bến xe Miền Tây";
    private static final String AN_SUONG = "Bến xe An Sương";
    private static final String MY_DINH = "Bến xe Mỹ Đình";
    private static final String GIAP_BAT = "Bến xe Giáp Bát";
    private static final String GIA_LAM = "Bến xe Gia Lâm";
    private static final String NUOC_NGAM = "Bến xe Nước Ngầm";
    private static final String DA_NANG_STATION = "Bến xe Trung tâm Đà Nẵng";
    private static final String DA_LAT_STATION = "Bến xe Liên tỉnh Đà Lạt";
    private static final String NHA_TRANG_STATION = "Bến xe phía Nam Nha Trang";

    private enum Region { SOUTH, CENTRAL, NORTH }

    /** A line between two cities: stations at both ends, km, minutes, cheapest fare. Minor lines run less often. */
    private record Line(String from, String to, String fromStation, String toStation, int km, int minutes,
                        int fromPrice, boolean popular, Region region, boolean minor) {}

    private static Line south(String city, String hcmcStation, String cityStation, int km, int minutes, int fromPrice,
                              boolean popular) {
        return new Line(HCMC, city, hcmcStation, cityStation, km, minutes, fromPrice, popular, Region.SOUTH, false);
    }

    private static Line north(String city, String hanoiStation, String cityStation, int km, int minutes, int fromPrice,
                              boolean popular) {
        return new Line(HANOI, city, hanoiStation, cityStation, km, minutes, fromPrice, popular, Region.NORTH, false);
    }

    private static Line central(String city, String cityStation, int km, int minutes, int fromPrice, boolean popular) {
        return new Line(DA_NANG, city, DA_NANG_STATION, cityStation, km, minutes, fromPrice, popular, Region.CENTRAL, false);
    }

    private static Line smallSouth(String hcmcStation, String city, String station, int km, int minutes, int fromPrice) {
        return new Line(HCMC, city, hcmcStation, station, km, minutes, fromPrice, false, Region.SOUTH, true);
    }

    private static Line smallNorth(String hanoiStation, String city, String station, int km, int minutes, int fromPrice) {
        return new Line(HANOI, city, hanoiStation, station, km, minutes, fromPrice, false, Region.NORTH, true);
    }

    private static Line smallCentral(String city, String station, int km, int minutes, int fromPrice) {
        return new Line(DA_NANG, city, DA_NANG_STATION, station, km, minutes, fromPrice, false, Region.CENTRAL, true);
    }

    /** A direct line between two cities other than through a hub. */
    private static Line link(Region region, String from, String fromStation, String to, String toStation, int km,
                             int minutes, int fromPrice) {
        return new Line(from, to, fromStation, toStation, km, minutes, fromPrice, false, region, true);
    }

    private static final List<Line> LINES = List.of(
            south("Lâm Đồng", MIEN_DONG, DA_LAT_STATION, 308, 420, 280_000, true),
            south("Cần Thơ", MIEN_TAY, "Bến xe Trung tâm Cần Thơ", 170, 210, 165_000, true),
            south("Khánh Hòa", MIEN_DONG, NHA_TRANG_STATION, 430, 510, 290_000, true),
            south("Lâm Đồng", MIEN_DONG, "Bến xe Phan Thiết", 200, 240, 190_000, false),
            south("An Giang", MIEN_TAY, "Bến xe Châu Đốc", 250, 360, 220_000, true),
            south("An Giang", MIEN_TAY, "Bến xe Rạch Giá", 250, 330, 230_000, false),
            south("Đắk Lắk", MIEN_DONG, "Bến xe phía Bắc Buôn Ma Thuột", 350, 480, 260_000, false),
            south("Tây Ninh", AN_SUONG, "Bến xe Tây Ninh", 100, 150, 90_000, false),
            south("Vĩnh Long", MIEN_TAY, "Bến xe Bến Tre", 85, 120, 95_000, false),
            south("Cà Mau", MIEN_TAY, "Bến xe Cà Mau", 300, 480, 250_000, false),
            south("Gia Lai", MIEN_DONG, "Bến xe Quy Nhơn", 650, 720, 400_000, false),

            new Line(HCMC, DA_NANG, MIEN_DONG, DA_NANG_STATION, 960, 1140, 450_000, false, Region.CENTRAL, false),

            north("Lào Cai", MY_DINH, "Bến xe Sa Pa", 320, 360, 280_000, true),
            north("Hải Phòng", GIA_LAM, "Bến xe Vĩnh Niệm", 120, 135, 120_000, true),
            north("Quảng Ninh", MY_DINH, "Bến xe Bãi Cháy", 155, 180, 150_000, false),
            north("Ninh Bình", GIAP_BAT, "Bến xe Ninh Bình", 95, 120, 100_000, false),
            north("Thanh Hóa", GIAP_BAT, "Bến xe phía Bắc Thanh Hóa", 155, 180, 120_000, false),
            north("Nghệ An", NUOC_NGAM, "Bến xe Vinh", 300, 360, 200_000, false),
            north("Tuyên Quang", MY_DINH, "Bến xe Hà Giang", 300, 390, 220_000, false),
            new Line(HANOI, DA_NANG, NUOC_NGAM, DA_NANG_STATION, 770, 900, 400_000, false, Region.CENTRAL, false),

            central("Huế", "Bến xe phía Nam Huế", 100, 150, 110_000, true),
            central("Quảng Ngãi", "Bến xe Quảng Ngãi", 135, 170, 100_000, false),
            central("Quảng Trị", "Bến xe Đồng Hới", 270, 330, 180_000, false),
            central("Gia Lai", "Bến xe Đức Long Gia Lai", 390, 450, 230_000, false),
            central("Gia Lai", "Bến xe Quy Nhơn", 310, 390, 200_000, false),
            new Line("Khánh Hòa", "Lâm Đồng", NHA_TRANG_STATION, DA_LAT_STATION, 135, 210, 130_000, false, Region.CENTRAL, false),

            smallSouth(MIEN_DONG, "Đồng Nai", "Bến xe Biên Hòa", 35, 60, 50_000),
            smallSouth(MIEN_DONG, "Đồng Nai", "Bến xe Đồng Xoài", 120, 180, 110_000),
            smallSouth(MIEN_DONG, "Lâm Đồng", "Bến xe Gia Nghĩa", 220, 330, 180_000),
            smallSouth(MIEN_DONG, "Khánh Hòa", "Bến xe Phan Rang", 340, 390, 220_000),
            smallSouth(MIEN_TAY, "Tây Ninh", "Bến xe Long An", 50, 75, 50_000),
            smallSouth(MIEN_TAY, "Đồng Tháp", "Bến xe Tiền Giang", 70, 105, 70_000),
            smallSouth(MIEN_TAY, "Vĩnh Long", "Bến xe Vĩnh Long", 135, 180, 110_000),
            smallSouth(MIEN_TAY, "Đồng Tháp", "Bến xe Cao Lãnh", 160, 210, 120_000),
            smallSouth(MIEN_TAY, "Vĩnh Long", "Bến xe Trà Vinh", 200, 270, 130_000),
            smallSouth(MIEN_TAY, "Cần Thơ", "Bến xe Vị Thanh", 240, 300, 150_000),
            smallSouth(MIEN_TAY, "Cần Thơ", "Bến xe Sóc Trăng", 230, 300, 160_000),
            smallSouth(MIEN_TAY, "Cà Mau", "Bến xe Bạc Liêu", 280, 360, 180_000),

            smallNorth(GIA_LAM, "Bắc Ninh", "Bến xe Bắc Ninh", 35, 60, 50_000),
            smallNorth(GIA_LAM, "Bắc Ninh", "Bến xe Bắc Giang", 55, 75, 60_000),
            smallNorth(GIA_LAM, "Lạng Sơn", "Bến xe Lạng Sơn", 155, 180, 130_000),
            smallNorth(MY_DINH, "Cao Bằng", "Bến xe Cao Bằng", 280, 390, 220_000),
            smallNorth(MY_DINH, "Thái Nguyên", "Bến xe Bắc Kạn", 165, 210, 130_000),
            smallNorth(MY_DINH, "Thái Nguyên", "Bến xe Thái Nguyên", 80, 105, 80_000),
            smallNorth(MY_DINH, "Tuyên Quang", "Bến xe Tuyên Quang", 135, 165, 120_000),
            smallNorth(MY_DINH, "Lào Cai", "Bến xe Yên Bái", 180, 195, 140_000),
            smallNorth(MY_DINH, "Phú Thọ", "Bến xe Việt Trì", 90, 105, 80_000),
            smallNorth(MY_DINH, "Phú Thọ", "Bến xe Vĩnh Yên", 60, 80, 60_000),
            smallNorth(MY_DINH, "Phú Thọ", "Bến xe Hòa Bình", 75, 105, 70_000),
            smallNorth(MY_DINH, "Sơn La", "Bến xe Sơn La", 300, 360, 220_000),
            smallNorth(MY_DINH, "Điện Biên", "Bến xe Điện Biên Phủ", 470, 600, 320_000),
            smallNorth(MY_DINH, "Lai Châu", "Bến xe Lai Châu", 390, 480, 300_000),
            smallNorth(GIAP_BAT, "Ninh Bình", "Bến xe Phủ Lý", 60, 80, 60_000),
            smallNorth(GIAP_BAT, "Ninh Bình", "Bến xe Nam Định", 90, 110, 80_000),
            smallNorth(GIAP_BAT, "Hưng Yên", "Bến xe Thái Bình", 110, 135, 100_000),
            smallNorth(GIA_LAM, "Hưng Yên", "Bến xe Hưng Yên", 60, 90, 60_000),
            smallNorth(GIA_LAM, "Hải Phòng", "Bến xe Hải Dương", 60, 80, 60_000),
            smallNorth(NUOC_NGAM, "Hà Tĩnh", "Bến xe Hà Tĩnh", 340, 390, 220_000),

            smallCentral("Quảng Trị", "Bến xe Đông Hà", 170, 210, 130_000),
            smallCentral("Đắk Lắk", "Bến xe Tuy Hòa", 400, 480, 230_000),
            smallCentral("Quảng Ngãi", "Bến xe Kon Tum", 300, 390, 190_000),

            link(Region.CENTRAL, HCMC, MIEN_DONG, "Huế", "Bến xe phía Nam Huế", 1050, 1260, 480_000),
            link(Region.CENTRAL, HCMC, MIEN_DONG, "Gia Lai", "Bến xe Đức Long Gia Lai", 500, 600, 280_000),
            link(Region.CENTRAL, HCMC, MIEN_DONG, "Nghệ An", "Bến xe Vinh", 1450, 1680, 500_000),
            link(Region.CENTRAL, HANOI, NUOC_NGAM, "Huế", "Bến xe phía Nam Huế", 670, 780, 320_000),
            link(Region.CENTRAL, DA_NANG, DA_NANG_STATION, "Nghệ An", "Bến xe Vinh", 470, 600, 300_000),
            link(Region.CENTRAL, "Khánh Hòa", NHA_TRANG_STATION, "Đắk Lắk", "Bến xe phía Bắc Buôn Ma Thuột", 190, 270, 150_000),
            link(Region.SOUTH, "Cần Thơ", "Bến xe Trung tâm Cần Thơ", "Cà Mau", "Bến xe Cà Mau", 150, 180, 110_000),
            link(Region.SOUTH, "Cần Thơ", "Bến xe Trung tâm Cần Thơ", "An Giang", "Bến xe Châu Đốc", 115, 150, 90_000),
            link(Region.SOUTH, "Cần Thơ", "Bến xe Trung tâm Cần Thơ", "An Giang", "Bến xe Rạch Giá", 110, 140, 90_000),
            link(Region.SOUTH, HCMC, "Bến xe Vũng Tàu", "Lâm Đồng", DA_LAT_STATION, 330, 420, 220_000),
            link(Region.NORTH, "Hải Phòng", "Bến xe Vĩnh Niệm", "Quảng Ninh", "Bến xe Bãi Cháy", 70, 90, 70_000));

    /**
     * Approximate map positions (lat, lng) of the stations, used to ask Google Maps for live traffic.
     * The HCMC stations are placed at the stations; the other ends are close to the city's bus station.
     * Managers can correct them through PUT /api/v1/manage/routes/{id}.
     */
    private static final Map<String, double[]> STATION_POSITIONS = Map.ofEntries(
            Map.entry(MIEN_DONG, new double[]{10.8790, 106.8155}),
            Map.entry(MIEN_TAY, new double[]{10.7404, 106.6188}),
            Map.entry(AN_SUONG, new double[]{10.8436, 106.6128}),
            Map.entry(DA_LAT_STATION, new double[]{11.9273, 108.4446}),
            Map.entry("Bến xe Vũng Tàu", new double[]{10.3520, 107.0857}),
            Map.entry("Bến xe Trung tâm Cần Thơ", new double[]{9.9955, 105.7433}),
            Map.entry(NHA_TRANG_STATION, new double[]{12.2210, 109.1500}),
            Map.entry("Bến xe Phan Thiết", new double[]{10.9400, 108.1000}),
            Map.entry("Bến xe Châu Đốc", new double[]{10.6905, 105.1140}),
            Map.entry("Bến xe Rạch Giá", new double[]{10.0050, 105.0900}),
            Map.entry("Bến xe phía Bắc Buôn Ma Thuột", new double[]{12.7000, 108.0560}),
            Map.entry("Bến xe Tây Ninh", new double[]{11.3100, 106.1000}),
            Map.entry("Bến xe Bến Tre", new double[]{10.2600, 106.3650}),
            Map.entry("Bến xe Cà Mau", new double[]{9.1700, 105.1700}),
            Map.entry("Bến xe Quy Nhơn", new double[]{13.7690, 109.2230}),
            Map.entry(MY_DINH, new double[]{21.0286, 105.7782}),
            Map.entry(GIAP_BAT, new double[]{20.9803, 105.8412}),
            Map.entry(GIA_LAM, new double[]{21.0480, 105.8780}),
            Map.entry(NUOC_NGAM, new double[]{20.9640, 105.8423}),
            Map.entry(DA_NANG_STATION, new double[]{16.0560, 108.1720}),
            Map.entry("Bến xe Sa Pa", new double[]{22.3364, 103.8438}),
            Map.entry("Bến xe Vĩnh Niệm", new double[]{20.8230, 106.6850}),
            Map.entry("Bến xe Bãi Cháy", new double[]{20.9600, 107.0400}),
            Map.entry("Bến xe Ninh Bình", new double[]{20.2580, 105.9760}),
            Map.entry("Bến xe phía Bắc Thanh Hóa", new double[]{19.8260, 105.7830}),
            Map.entry("Bến xe Vinh", new double[]{18.6730, 105.6813}),
            Map.entry("Bến xe Hà Giang", new double[]{22.8230, 104.9840}),
            Map.entry("Bến xe phía Nam Huế", new double[]{16.4510, 107.5900}),
            Map.entry("Bến xe Hội An", new double[]{15.8860, 108.3180}),
            Map.entry("Bến xe Quảng Ngãi", new double[]{15.1200, 108.8000}),
            Map.entry("Bến xe Đồng Hới", new double[]{17.4690, 106.6000}),
            Map.entry("Bến xe Đức Long Gia Lai", new double[]{13.9800, 108.0100}),
            Map.entry("Bến xe Bình Dương", new double[]{10.9804, 106.6519}),
            Map.entry("Bến xe Biên Hòa", new double[]{10.9574, 106.8427}),
            Map.entry("Bến xe Đồng Xoài", new double[]{11.5349, 106.8835}),
            Map.entry("Bến xe Gia Nghĩa", new double[]{12.0046, 107.6907}),
            Map.entry("Bến xe Phan Rang", new double[]{11.5670, 108.9886}),
            Map.entry("Bến xe Long An", new double[]{10.5360, 106.4130}),
            Map.entry("Bến xe Tiền Giang", new double[]{10.3600, 106.3600}),
            Map.entry("Bến xe Vĩnh Long", new double[]{10.2540, 105.9720}),
            Map.entry("Bến xe Cao Lãnh", new double[]{10.4600, 105.6330}),
            Map.entry("Bến xe Trà Vinh", new double[]{9.9347, 106.3453}),
            Map.entry("Bến xe Vị Thanh", new double[]{9.7840, 105.4700}),
            Map.entry("Bến xe Sóc Trăng", new double[]{9.6030, 105.9800}),
            Map.entry("Bến xe Bạc Liêu", new double[]{9.2940, 105.7240}),
            Map.entry("Bến xe Bắc Ninh", new double[]{21.1861, 106.0763}),
            Map.entry("Bến xe Bắc Giang", new double[]{21.2731, 106.1946}),
            Map.entry("Bến xe Lạng Sơn", new double[]{21.8530, 106.7610}),
            Map.entry("Bến xe Cao Bằng", new double[]{22.6660, 106.2580}),
            Map.entry("Bến xe Bắc Kạn", new double[]{22.1470, 105.8340}),
            Map.entry("Bến xe Thái Nguyên", new double[]{21.5940, 105.8480}),
            Map.entry("Bến xe Tuyên Quang", new double[]{21.8230, 105.2140}),
            Map.entry("Bến xe Yên Bái", new double[]{21.7050, 104.8700}),
            Map.entry("Bến xe Việt Trì", new double[]{21.3220, 105.4020}),
            Map.entry("Bến xe Vĩnh Yên", new double[]{21.3090, 105.6040}),
            Map.entry("Bến xe Hòa Bình", new double[]{20.8170, 105.3380}),
            Map.entry("Bến xe Sơn La", new double[]{21.3270, 103.9140}),
            Map.entry("Bến xe Điện Biên Phủ", new double[]{21.3860, 103.0170}),
            Map.entry("Bến xe Lai Châu", new double[]{22.3960, 103.4580}),
            Map.entry("Bến xe Phủ Lý", new double[]{20.5410, 105.9140}),
            Map.entry("Bến xe Nam Định", new double[]{20.4340, 106.1770}),
            Map.entry("Bến xe Thái Bình", new double[]{20.4460, 106.3420}),
            Map.entry("Bến xe Hưng Yên", new double[]{20.6460, 106.0510}),
            Map.entry("Bến xe Hải Dương", new double[]{20.9370, 106.3146}),
            Map.entry("Bến xe Hà Tĩnh", new double[]{18.3430, 105.9050}),
            Map.entry("Bến xe Đông Hà", new double[]{16.8160, 107.1000}),
            Map.entry("Bến xe Tuy Hòa", new double[]{13.0880, 109.3090}),
            Map.entry("Bến xe Kon Tum", new double[]{14.3500, 108.0000}));

    /** A fictional operator, the regions it runs in and the licence plate prefix of its coaches. */
    private record Company(String name, String color, double rating, String plate, Set<Region> regions) {}

    /** Five operators run in each region. */
    private static final List<Company> COMPANIES = List.of(
            new Company("Sao Việt Express", "#0F4C81", 4.6, "51B", Set.of(Region.SOUTH, Region.CENTRAL, Region.NORTH)),
            new Company("Mekong Xanh", "#22A06B", 4.4, "51B", Set.of(Region.SOUTH)),
            new Company("Cao Nguyên Limousine", "#7C3AED", 4.8, "51B", Set.of(Region.SOUTH, Region.CENTRAL)),
            new Company("Biển Xanh Coach", "#E8590C", 4.2, "51B", Set.of(Region.SOUTH, Region.CENTRAL)),
            new Company("Phương Nam Lines", "#D97706", 4.5, "51B", Set.of(Region.SOUTH)),
            new Company("Hà Thành Limousine", "#DC2626", 4.9, "29B", Set.of(Region.NORTH)),
            new Company("Tây Bắc Travel", "#059669", 4.3, "29B", Set.of(Region.NORTH)),
            new Company("Đông Hải Bus", "#0891B2", 4.1, "29B", Set.of(Region.NORTH)),
            new Company("Sông Hàn Express", "#6366F1", 4.7, "43B", Set.of(Region.CENTRAL)),
            new Company("Trường Sơn Coach", "#9A3412", 4.0, "43B", Set.of(Region.CENTRAL, Region.NORTH)));

    /** Departure times. Routes take turns using these, so they don't all look the same. */
    private static final List<List<LocalTime>> TIMETABLES = List.of(
            times("05:30", "07:45", "10:00", "13:15", "15:30", "19:00", "22:00"),
            times("06:00", "08:30", "11:00", "14:15", "18:00", "21:30"),
            times("06:45", "09:15", "12:30", "16:45", "20:00", "23:00"),
            times("05:15", "09:45", "13:00", "17:30", "22:30"));
    /** Trips of nine hours or more mostly leave in the morning or evening. */
    private static final List<LocalTime> LONG_TIMETABLE = times("07:00", "09:30", "16:30", "18:00", "20:00");

    /** Minor lines have four departures, so four different operators. */
    private static final List<List<LocalTime>> SMALL_TIMETABLES = List.of(
            times("06:00", "10:00", "14:00", "18:00"),
            times("07:00", "11:30", "15:30", "20:00"));

    /** Per coach type: seat rows it comes in (4 seats a row), fare above the cheapest, and speed. */
    private static final CoachType[] TYPES = {CoachType.STANDARD, CoachType.PREMIUM, CoachType.SLEEPER};
    private static final int[][] ROWS = {{9, 11, 10}, {6, 5, 7}, {10, 9, 11}};
    private static final double[] FARE_EXTRA = {0, 0.35, 0.15};
    private static final double[] DURATION_FACTOR = {1.08, 0.90, 1.0};

    private static final int COACHES_PER_OPERATOR = 6;
    /** Time a coach needs between two trips. */
    private static final int TURNAROUND_MINUTES = 30;

    private final RouteRepository routes;
    private final OperatorRepository operators;
    private final CoachRepository coaches;
    private final TripRepository trips;
    private final BookingRepository bookings;
    private final PromoCodeRepository promoCodes;
    private final PricingService pricing;
    private final int days;

    public DataSeeder(RouteRepository routes, OperatorRepository operators, CoachRepository coaches,
                      TripRepository trips, BookingRepository bookings, PromoCodeRepository promoCodes,
                      PricingService pricing, @Value("${app.seed.days:14}") int days) {
        this.routes = routes;
        this.operators = operators;
        this.coaches = coaches;
        this.trips = trips;
        this.bookings = bookings;
        this.promoCodes = promoCodes;
        this.pricing = pricing;
        this.days = days;
    }

    private static List<LocalTime> times(String... values) {
        return Arrays.stream(values).map(LocalTime::parse).toList();
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (routes.count() == 0) {
            seedBaseData();
        }

        List<Route> newRoutes = addMissingRoutes();
        addMissingPositions();

        List<Route> routeList = routes.findAll(Sort.by("id")).stream().filter(Route::isActive).toList();
        List<Coach> fleet = coaches.findAll(Sort.by("id")).stream()
                .filter(c -> c.getStatus() == CoachStatus.ACTIVE && c.getOperator().isActive())
                .collect(Collectors.toCollection(ArrayList::new));
        if (routeList.isEmpty() || fleet.isEmpty()) return;

        LocalDate today = LocalDate.now();
        int added = 0;
        for (int day = 0; day < days; day++) {
            LocalDate date = today.plusDays(day);
            // a day that already has trips only needs them for the routes added just now
            boolean dayHasTrips = trips.existsByDepartureTimeBetween(date.atStartOfDay(), date.atTime(LocalTime.MAX));
            List<Route> toSeed = dayHasTrips ? newRoutes : routeList;
            if (toSeed.isEmpty()) continue;
            seedTrips(date, toSeed, fleet);
            added++;
        }
        if (added > 0) log.info("Added sample trips for {} day(s)", added);
    }

    private void seedBaseData() {
        log.info("Empty database: adding sample operators, coaches, routes and trips");

        List<Operator> ops = new ArrayList<>();
        for (int i = 0; i < COMPANIES.size(); i++) {
            Company c = COMPANIES.get(i);
            ops.add(new Operator(c.name(), c.color(), c.rating(), "1900 60%02d".formatted(i + 1),
                    "operator%02d@hcoach.example".formatted(i + 1)));
        }
        ops = operators.saveAll(ops);

        List<Coach> fleet = new ArrayList<>();
        int n = 0;
        for (int o = 0; o < ops.size(); o++) {
            for (int i = 0; i < COACHES_PER_OPERATOR; i++, n++) {
                int t = i % TYPES.length;
                fleet.add(new Coach(plate(COMPANIES.get(o).plate(), n), ops.get(o), TYPES[t], ROWS[t][n % 3],
                        2019 + n % 7));
            }
        }
        fleet = coaches.saveAll(fleet);
        fleet.get(fleet.size() - 1).setStatus(CoachStatus.MAINTENANCE); // one coach in the workshop

        List<Route> routeList = routes.saveAll(sampleRoutes());

        LocalDate today = LocalDate.now();
        promoCodes.saveAll(List.of(
                new PromoCode("FIRSTRIDE", "10% off your first ride", 10, null, null, null, null),
                new PromoCode("WEEKEND", "15% off fares of 300.000 ₫ or more", 15,
                        today.minusDays(7), today.plusDays(60), 500, new BigDecimal("300000")),
                new PromoCode("TET2027", "20% off for Tết 2027 travel", 20,
                        LocalDate.of(2027, 1, 20), LocalDate.of(2027, 2, 20), 1000, null),
                new PromoCode("HELLOSAIGON", "Launch offer (ended)", 25,
                        LocalDate.of(2026, 6, 1), LocalDate.of(2026, 8, 31), 200, null)));

        // A completed trip, so "Find my booking" has something to find: HC-48213 / sam@example.com
        Route canTho = routeList.stream()
                .filter(r -> r.getOrigin().equals(HCMC) && r.getDestination().equals("Cần Thơ"))
                .findFirst().orElseThrow();
        LocalDateTime dep = LocalDateTime.of(2025, 1, 12, 8, 30);
        Trip past = trips.save(new Trip(canTho, fleet.get(1), dep, dep.plusMinutes(canTho.getDurationMinutes()),
                canTho.getFromPrice()));
        saveBooking("HC-48213", past, "Sam Nguyen", "sam@example.com", List.of("3A"));
    }

    /** Both directions of every sample line. */
    private static List<Route> sampleRoutes() {
        List<Route> list = new ArrayList<>();
        for (Line l : LINES) {
            BigDecimal price = BigDecimal.valueOf(l.fromPrice());
            list.add(new Route(l.from(), l.to(), l.fromStation(), l.toStation(), l.km(), l.minutes(), price,
                    l.popular()));
            list.add(new Route(l.to(), l.from(), l.toStation(), l.fromStation(), l.km(), l.minutes(), price, false));
        }
        return list;
    }

    /**
     * Adds sample routes a database from an earlier version doesn't have. A route a manager removed is still in
     * the table (only marked inactive), so it is not added again.
     */
    private List<Route> addMissingRoutes() {
        Set<String> existing = routes.findAll().stream().map(DataSeeder::key).collect(Collectors.toSet());
        List<Route> missing = sampleRoutes().stream().filter(r -> !existing.contains(key(r))).toList();
        if (missing.isEmpty()) return List.of();
        log.info("Adding {} new sample route(s)", missing.size());
        return routes.saveAll(missing);
    }

    /** Two towns can share a province, so a route is told apart by its stations too. */
    private static String key(Route r) {
        return String.join("|", r.getOrigin(), r.getDestination(), r.getOriginStation(), r.getDestinationStation());
    }

    /** Fills in station positions for routes created before positions existed (only where none are set). */
    private void addMissingPositions() {
        int updated = 0;
        for (Route route : routes.findAll()) {
            double[] from = STATION_POSITIONS.get(route.getOriginStation());
            double[] to = STATION_POSITIONS.get(route.getDestinationStation());
            boolean changed = false;
            if (route.getOriginLat() == null && from != null) {
                route.setOriginPosition(from[0], from[1]);
                changed = true;
            }
            if (route.getDestinationLat() == null && to != null) {
                route.setDestinationPosition(to[0], to[1]);
                changed = true;
            }
            if (changed) updated++;
        }
        if (updated > 0) log.info("Added station map positions to {} route(s)", updated);
    }

    /** One departure still to be created. */
    private record Plan(Operator operator, int type, LocalDateTime departure, LocalDateTime arrival, double extra) {}

    /**
     * Each route gets 4–7 departures a day from the operators of its region, with different coach types, journey
     * times and fares. A coach is never put on two trips at once: when none of the operator's coaches is free,
     * one is added to the fleet.
     */
    private void seedTrips(LocalDate date, List<Route> routeList, List<Coach> fleet) {
        List<Operator> ops = fleet.stream().map(Coach::getOperator).distinct().toList();

        // Trips around this day that already keep a coach busy (a trip can last up to two days).
        Map<Long, List<Trip>> busy = trips.findByStatusAndDepartureTimeBetween(TripStatus.SCHEDULED,
                        date.minusDays(2).atStartOfDay(), date.plusDays(2).atTime(LocalTime.MAX)).stream()
                .collect(Collectors.groupingBy(t -> t.getCoach().getId(), HashMap::new, Collectors.toList()));

        for (int r = 0; r < routeList.size(); r++) {
            Route route = routeList.get(r);
            List<Plan> plans = plan(date, r, route, operatorsFor(route, ops));
            double cheapest = plans.stream().mapToDouble(Plan::extra).min().orElse(0);

            for (int i = 0; i < plans.size(); i++) {
                Plan p = plans.get(i);
                Coach coach = fleet.stream()
                        .filter(c -> c.getOperator().equals(p.operator()) && c.getType() == TYPES[p.type()])
                        .filter(c -> isFree(busy.get(c.getId()), p.departure(), p.arrival()))
                        .findFirst().orElse(null);
                if (coach == null) {
                    coach = addCoach(p.operator(), p.type(), fleet);
                    fleet.add(coach);
                }

                // the cheapest departure of the day costs exactly the route's "from" price
                long fare = route.getFromPrice().longValue() + Math.round((p.extra() - cheapest) / 5000) * 5000;
                Trip trip = trips.save(new Trip(route, coach, p.departure(), p.arrival(), BigDecimal.valueOf(fare)));
                busy.computeIfAbsent(coach.getId(), id -> new ArrayList<>()).add(trip);

                // Popular routes get some seats already sold: some coaches nearly empty, some nearly full.
                if (route.isPopular()) seedStationSale(trip, i, (r + i * 3 + date.getDayOfYear()) % 8);
            }
        }
    }

    private static List<Plan> plan(LocalDate date, int r, Route route, List<Operator> ops) {
        int minutes = route.getDurationMinutes();
        Line line = lineOf(route);
        List<LocalTime> timetable = line != null && line.minor() ? SMALL_TIMETABLES.get((r + r / 2) % SMALL_TIMETABLES.size())
                : minutes >= 540 ? LONG_TIMETABLE
                : TIMETABLES.get((r + r / 2) % TIMETABLES.size());
        int day = date.getDayOfYear();

        List<Plan> plans = new ArrayList<>();
        for (int i = 0; i < timetable.size(); i++) {
            Operator operator = ops.get((r / 2 + i + day) % ops.size());
            int type = (i + r + day) % TYPES.length;
            LocalTime time = timetable.get(i);
            boolean evening = time.getHour() >= 16 && time.getHour() <= 20;
            boolean morning = time.getHour() >= 7 && time.getHour() <= 9;

            // busy hours and rush-hour traffic make a trip slower and dearer; better rated operators charge more
            double duration = minutes * (DURATION_FACTOR[type] + (evening ? 0.05 : 0));
            LocalDateTime departure = LocalDateTime.of(date, time);
            LocalDateTime arrival = departure.plusMinutes(Math.max(10, Math.round(duration / 5) * 5));
            double extra = route.getFromPrice().doubleValue()
                    * (FARE_EXTRA[type] + (evening ? 0.10 : morning ? 0.05 : 0) + (operator.getRating() - 4.0) * 0.08);
            plans.add(new Plan(operator, type, departure, arrival, extra));
        }
        return plans;
    }

    /** The sample line a route belongs to, in either direction; null for a route added by a manager. */
    private static Line lineOf(Route route) {
        String there = key(route);
        return LINES.stream()
                .filter(l -> there.equals(String.join("|", l.from(), l.to(), l.fromStation(), l.toStation()))
                        || there.equals(String.join("|", l.to(), l.from(), l.toStation(), l.fromStation())))
                .findFirst().orElse(null);
    }

    /** The operators of the route's region. A route or operator added by a manager is not tied to a region. */
    private static List<Operator> operatorsFor(Route route, List<Operator> ops) {
        Line line = lineOf(route);
        if (line == null) return ops;
        Region region = line.region();
        List<Operator> local = ops.stream()
                .filter(o -> COMPANIES.stream()
                        .anyMatch(c -> c.name().equals(o.getName()) && c.regions().contains(region)))
                .toList();
        return local.isEmpty() ? ops : local;
    }

    private static boolean isFree(List<Trip> booked, LocalDateTime departure, LocalDateTime arrival) {
        return booked == null || booked.stream().noneMatch(t ->
                t.getDepartureTime().isBefore(arrival.plusMinutes(TURNAROUND_MINUTES))
                        && t.getArrivalTime().isAfter(departure.minusMinutes(TURNAROUND_MINUTES)));
    }

    private Coach addCoach(Operator operator, int type, List<Coach> fleet) {
        // same plate prefix as the operator's other coaches
        String prefix = fleet.stream().filter(c -> c.getOperator().equals(operator))
                .map(c -> c.getPlateNumber().substring(0, 3)).findFirst().orElse("51B");
        int n = (int) coaches.count();
        while (coaches.existsByPlateNumberIgnoreCase(plate(prefix, n))) n++;
        return coaches.save(new Coach(plate(prefix, n), operator, TYPES[type], ROWS[type][n % 3], 2019 + n % 7));
    }

    /** Vietnamese passenger-coach plates look like 51B-123.45. */
    private static String plate(String prefix, int n) {
        return "%s-%03d.%02d".formatted(prefix, 100 + n * 37 % 900, 10 + n * 13 % 90);
    }

    /** Sells about {@code load} tenths of the seats at the station counter. */
    private void seedStationSale(Trip trip, int pattern, int load) {
        List<String> seats = SeatLayout.allSeats(trip.getCoach().getSeatRows()).stream()
                .filter(s -> (SeatLayout.rowOf(s) * 7 + (s.charAt(s.length() - 1) - 'A') * 3 + pattern) % 10 < load)
                .toList();
        if (seats.isEmpty()) return;

        String code;
        do {
            code = "HC-" + ThreadLocalRandom.current().nextInt(10000, 100000);
        } while (bookings.existsByBookingCode(code));
        saveBooking(code, trip, "Bán tại quầy", "quay@hcoach.example", seats);
    }

    private void saveBooking(String code, Trip trip, String name, String email, List<String> seats) {
        var price = pricing.quote(trip, seats, null);
        bookings.save(new Booking(code, trip, name, email, null, seats,
                price.fare(), price.discount(), price.tax(), price.total(), null, PaymentMethod.CARD));
    }
}
