package com.busbooking;

import com.busbooking.service.AccountMailer;
import com.busbooking.service.LoggingAccountMailer;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.assertInstanceOf;

@SpringBootTest
@ActiveProfiles("h2") // tests use the in-memory database, not MySQL
class BusTicketBookingApplicationTests {

	@Autowired AccountMailer mailer;

	@Test
	void contextLoads() {
	}

	@Test
	void testsNeverSendRealEmail() {
		assertInstanceOf(LoggingAccountMailer.class, mailer);
	}

}
