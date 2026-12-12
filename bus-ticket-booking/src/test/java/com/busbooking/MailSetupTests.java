package com.busbooking;

import com.busbooking.service.AccountMailer;
import com.busbooking.service.LoggingAccountMailer;
import com.busbooking.service.SmtpAccountMailer;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.mail.javamail.JavaMailSender;

import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.mockito.Mockito.mock;

/** Which mailer the app picks for each way of filling in the MAIL_ lines of .env. */
class MailSetupTests {

    private static void assertMailer(Class<? extends AccountMailer> expected, String host, String user, String password) {
        new ApplicationContextRunner()
                .withBean(JavaMailSender.class, () -> mock(JavaMailSender.class))
                .withUserConfiguration(SmtpAccountMailer.class, LoggingAccountMailer.class)
                .withPropertyValues("spring.mail.host=" + host, "spring.mail.username=" + user, "spring.mail.password=" + password)
                .run(context -> assertInstanceOf(expected, context.getBean(AccountMailer.class)));
    }

    @Test
    void noMailSettingsWritesTheLinkToTheLog() {
        assertMailer(LoggingAccountMailer.class, "", "", "");
    }

    @Test
    void halfFilledMailSettingsStillWriteTheLinkToTheLog() {
        assertMailer(LoggingAccountMailer.class, "smtp.gmail.com", "", "");
        assertMailer(LoggingAccountMailer.class, "smtp.gmail.com", "shop@example.com", "");
        assertMailer(LoggingAccountMailer.class, "smtp.gmail.com", "", "app-password");
        assertMailer(LoggingAccountMailer.class, "", "shop@example.com", "app-password");
    }

    @Test
    void completeMailSettingsSendEmail() {
        assertMailer(SmtpAccountMailer.class, "smtp.gmail.com", "shop@example.com", "app-password");
        assertMailer(SmtpAccountMailer.class, "smtp.gmail.com", "shop@example.com", "pa'ss word"); // any characters
    }
}
