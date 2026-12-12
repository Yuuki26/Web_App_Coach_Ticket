package com.busbooking.service;

import com.busbooking.model.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Conditional;
import org.springframework.stereotype.Component;

/**
 * Development stand-in for email: writes the verification link to the application log so a
 * new account can be verified locally. Used unless the mail settings are complete; see {@link MailConfigured}.
 */
@Component
@Conditional(MailConfigured.Not.class)
public class LoggingAccountMailer implements AccountMailer {

    private static final Logger log = LoggerFactory.getLogger(LoggingAccountMailer.class);

    public LoggingAccountMailer(@Value("${spring.mail.host:}") String host) {
        if (!host.isBlank()) {
            log.warn("MAIL_HOST is set but MAIL_USERNAME or MAIL_PASSWORD is empty: "
                    + "no email is sent, verification links are written to this log instead");
        }
    }

    @Override
    public void sendVerificationLink(User user, String link) {
        log.info("[dev mail] Verification link for user {}: {}", user.getId(), link);
    }
}
