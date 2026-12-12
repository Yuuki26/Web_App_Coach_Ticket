package com.busbooking;

import com.busbooking.dto.BookingLookupRequest;
import com.busbooking.dto.BookingRequest;
import com.busbooking.dto.BookingResponse;
import com.busbooking.dto.QuoteRequest;
import com.busbooking.dto.QuoteResponse;
import com.busbooking.dto.TripResponse;
import com.busbooking.exception.BookingException;
import com.busbooking.exception.NotFoundException;
import com.busbooking.model.PaymentMethod;
import com.busbooking.service.BookingService;
import com.busbooking.service.SeatLayout;
import com.busbooking.service.TripService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import com.busbooking.model.Route;
import com.busbooking.config.DataSeeder;
import com.busbooking.config.ProvinceUpgrade;
import com.busbooking.repository.RouteRepository;
import com.busbooking.repository.TripRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static com.busbooking.config.DataSeeder.HCMC;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
@ActiveProfiles("h2") // tests use the in-memory database, not MySQL
class BookingFlowTests {

    @Autowired TripService tripService;
    @Autowired BookingService bookingService;
    @Autowired RouteRepository routeRepository;
    @Autowired TripRepository tripRepository;
    @Autowired DataSeeder dataSeeder;
    @Autowired ProvinceUpgrade provinceUpgrade;

    private TripResponse anyTrip(String from, String to) {
        List<TripResponse> trips = tripService.search(from, to, LocalDate.now().plusDays(3));
        assertTrue(trips.size() >= 5);
        return trips.get(0);
    }

    @Test
    void sampleDataCoversTheWholeCountryWithVariedTrips() {
        for (String[] route : new String[][]{{"Hà Nội", "Lào Cai"}, {"Đà Nẵng", "Huế"}, {HCMC, "Lâm Đồng"}}) {
            List<TripResponse> trips = tripService.search(route[0], route[1], LocalDate.now().plusDays(3));
            assertTrue(trips.size() >= 5, route[1]);
            assertEquals(5, trips.stream().map(TripResponse::operatorName).distinct().count(), route[1]);
            assertEquals(3, trips.stream().map(TripResponse::coachType).distinct().count(), route[1]);
            assertTrue(trips.stream().map(TripResponse::price).distinct().count() > 2, route[1]);
            assertTrue(trips.stream().map(TripResponse::durationMinutes).distinct().count() > 2, route[1]);
        }
    }

    @Test
    void everyRouteHasSeveralOperatorsAndAll34ProvincesAreServed() {
        List<Route> routes = routeRepository.findAll();
        assertEquals(34, routes.stream().filter(Route::isActive).map(Route::getOrigin).distinct().count());
        for (Route r : routes) {
            if (!r.isActive()) continue;
            var trips = tripService.search(r.getOrigin(), r.getDestination(), LocalDate.now().plusDays(3));
            long operators = trips.stream().map(TripResponse::operatorName).distinct().count();
            assertTrue(operators >= 4, r.getOrigin() + " → " + r.getDestination() + ": " + operators);
        }
    }

    @Test
    void restartAddsASampleRouteThatIsMissing() {
        Route old = routeRepository.findAll().stream()
                .filter(r -> r.getOrigin().equals("Cần Thơ") && r.getDestination().equals("Cà Mau"))
                .findFirst().orElseThrow();
        tripRepository.deleteAll(tripRepository.findAll().stream()
                .filter(t -> t.getRoute().getId().equals(old.getId())).toList());
        routeRepository.delete(old);

        dataSeeder.run();

        assertEquals(4, tripService.search("Cần Thơ", "Cà Mau", LocalDate.now().plusDays(3)).size());
        assertEquals(1, routeRepository.findAll().stream()
                .filter(r -> r.getOrigin().equals("Cần Thơ") && r.getDestination().equals("Cà Mau")).count());
    }

    @Test
    void theSampleDataAlreadyUsesThe34Names() {
        provinceUpgrade.run();
        long count = routeRepository.count();
        dataSeeder.run(); // would add the line back if the upgrade had renamed one of the sample routes
        assertEquals(count, routeRepository.count());
    }

    @Test
    void townsInOneProvinceKeepTheirOwnStations() {
        var stations = tripService.search(HCMC, "Lâm Đồng", LocalDate.now().plusDays(3)).stream()
                .map(TripResponse::destinationStation).collect(Collectors.toSet());
        assertEquals(Set.of("Bến xe Liên tỉnh Đà Lạt", "Bến xe Phan Thiết", "Bến xe Gia Nghĩa"), stations);
    }

    @Test
    void aDatabaseFrom63ProvincesIsMovedTo34() {
        Route renamed = routeRepository.save(new Route(HCMC, "Sóc Trăng", "A", "B", 230, 300,
                new BigDecimal("160000"), false));
        Route retired = routeRepository.save(new Route(HCMC, "Vũng Tàu", "A", "B", 125, 150,
                new BigDecimal("160000"), true));
        try {
            provinceUpgrade.run();

            Route moved = routeRepository.findById(renamed.getId()).orElseThrow();
            assertEquals("Cần Thơ", moved.getDestination());
            assertTrue(moved.isActive());
            Route gone = routeRepository.findById(retired.getId()).orElseThrow();
            assertEquals("Vũng Tàu", gone.getDestination()); // old names stay readable on old tickets
            assertFalse(gone.isActive());
            assertFalse(gone.isPopular());
        } finally {
            routeRepository.deleteById(renamed.getId());
            routeRepository.deleteById(retired.getId());
        }
    }

    private String freeSeat(TripResponse trip, int minRow) {
        var map = tripService.seatMap(trip.id());
        return SeatLayout.allSeats(map.rows()).stream()
                .filter(s -> SeatLayout.rowOf(s) >= minRow && !map.bookedSeats().contains(s))
                .findFirst().orElseThrow();
    }

    private BookingRequest request(Long tripId, String email, String... seats) {
        return new BookingRequest(tripId, "Test Rider", email, null, List.of(seats), null, PaymentMethod.CARD);
    }

    @Test
    void priceIsFarePlusLegroomMinusPromoPlusTax() {
        TripResponse trip = anyTrip(HCMC, "An Giang");

        // One legroom seat (+30.000 ₫) and one normal seat, 10% off, then 8% VAT, whole đồng.
        QuoteResponse quote = bookingService.quote(new QuoteRequest(trip.id(), List.of("1A", "5B"), "firstride"));
        BigDecimal fare = trip.price().multiply(BigDecimal.valueOf(2)).add(new BigDecimal("30000"));

        assertEquals(0, fare.compareTo(quote.fare()));
        assertTrue(quote.promoApplied());
        assertEquals(0, quote.discount().compareTo(fare.multiply(new BigDecimal("0.10")).setScale(0, RoundingMode.HALF_UP)));
        assertEquals(quote.fare().subtract(quote.discount()).add(quote.tax()), quote.total());

        QuoteResponse badCode = bookingService.quote(new QuoteRequest(trip.id(), List.of("5B"), "NOPE"));
        assertFalse(badCode.promoApplied());
        assertEquals(0, badCode.discount().signum());
    }

    @Test
    void promoCodeRulesAreChecked() {
        TripResponse cheap = anyTrip(HCMC, "Tây Ninh"); // ~110.000 ₫ a seat

        // WEEKEND needs a fare of 300.000 ₫ or more.
        QuoteResponse oneSeat = bookingService.quote(new QuoteRequest(cheap.id(), List.of("5A"), "WEEKEND"));
        assertFalse(oneSeat.promoApplied());
        assertTrue(oneSeat.promoMessage().contains("at least"));
        QuoteResponse fourSeats = bookingService.quote(
                new QuoteRequest(cheap.id(), List.of("5A", "5B", "5C", "5D"), "WEEKEND"));
        assertTrue(fourSeats.promoApplied());

        QuoteResponse notYet = bookingService.quote(new QuoteRequest(cheap.id(), List.of("5A"), "TET2027"));
        assertFalse(notYet.promoApplied());
        assertTrue(notYet.promoMessage().startsWith("This code can be used from"));

        QuoteResponse expired = bookingService.quote(new QuoteRequest(cheap.id(), List.of("5A"), "HELLOSAIGON"));
        assertFalse(expired.promoApplied());
        assertTrue(expired.promoMessage().startsWith("This code expired"));
    }

    @Test
    void aSeatCanOnlyBeBookedOnceUntilItIsCancelled() {
        TripResponse trip = anyTrip(HCMC, "Khánh Hòa");
        String seat = freeSeat(trip, 3);

        BookingResponse first = bookingService.create(request(trip.id(), "first@example.com", seat));
        assertEquals("Upcoming", first.status());
        assertTrue(tripService.seatMap(trip.id()).bookedSeats().contains(seat));

        assertThrows(BookingException.class, () -> bookingService.create(request(trip.id(), "second@example.com", seat)));

        BookingLookupRequest ref = new BookingLookupRequest(first.bookingCode(), "FIRST@example.com");
        assertEquals("Cancelled", bookingService.cancel(ref).status());
        assertFalse(tripService.seatMap(trip.id()).bookedSeats().contains(seat));
        assertThrows(BookingException.class, () -> bookingService.cancel(ref));

        bookingService.create(request(trip.id(), "second@example.com", seat));
    }

    @Test
    void bookingsCarryStationsCoachTypeAndVietnamesePaymentOptions() {
        TripResponse trip = anyTrip("Đà Nẵng", "Huế");
        String seat = freeSeat(trip, 3);

        BookingResponse b = bookingService.create(new BookingRequest(trip.id(), "Lan Tran", "lan@example.com",
                "+84 912 345 678", List.of(seat), null, PaymentMethod.EWALLET));

        assertEquals(trip.id(), b.tripId());
        assertEquals("Bến xe Trung tâm Đà Nẵng", b.originStation());
        assertEquals("Bến xe phía Nam Huế", b.destinationStation());
        assertEquals(trip.coachType(), b.coachType());
    }

    @Test
    void lookupNeedsBothCodeAndEmail() {
        BookingResponse sample = bookingService.lookup(new BookingLookupRequest("hc-48213", "sam@example.com"));
        assertEquals("Completed", sample.status());
        // 165.000 ₫ fare + 8% VAT
        assertEquals(0, new BigDecimal("178200").compareTo(sample.total()));

        assertThrows(NotFoundException.class,
                () -> bookingService.lookup(new BookingLookupRequest("HC-48213", "someone@else.com")));
    }

    @Test
    void unknownSeatsAndTooManySeatsAreRejected() {
        TripResponse trip = anyTrip(HCMC, "Vĩnh Long");
        assertThrows(BookingException.class, () -> bookingService.create(request(trip.id(), "a@example.com", "13A")));
        assertThrows(BookingException.class, () -> bookingService.create(request(trip.id(), "a@example.com", "3E")));
        assertThrows(BookingException.class, () -> bookingService.create(
                request(trip.id(), "a@example.com", "3A", "3B", "3C", "3D", "4A", "4B", "4C")));
    }
}
