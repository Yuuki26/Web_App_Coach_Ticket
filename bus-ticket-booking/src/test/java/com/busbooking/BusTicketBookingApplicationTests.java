package com.busbooking;

import com.busbooking.service.AccountMailer;
import com.busbooking.service.LoggingAccountMailer;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.core.env.MutablePropertySources;
import org.springframework.core.env.PropertySourcesPropertyResolver;
import org.springframework.core.io.support.ResourcePropertySource;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.io.IOException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("h2") // tests use the in-memory database, not MySQL
class BusTicketBookingApplicationTests {

	@Autowired AccountMailer mailer;
	@Autowired MockMvc mvc;
	@Value("${app.public-url:not-set}") String site;

	@Test
	void contextLoads() {
	}

	@Test
	void testsNeverSendRealEmail() {
		assertInstanceOf(LoggingAccountMailer.class, mailer);
	}

	@Test
	void theBackendsFrontDoorSendsVisitorsToTheSite() throws Exception {
		mvc.perform(get("/"))
				.andExpect(status().isFound())
				.andExpect(redirectedUrl(site));
	}

	/** Reads only application.properties, so a .env or environment variable cannot hide a wrong default. */
	@Test
	void emailLinksOpenTheSiteWhenNothingIsConfigured() throws IOException {
		MutablePropertySources sources = new MutablePropertySources();
		sources.addLast(new ResourcePropertySource("classpath:application.properties"));

		assertEquals("http://localhost:3000/verify-email?token=",
				new PropertySourcesPropertyResolver(sources).getRequiredProperty("app.auth.verify-email-url"));
	}

}
