package com.busbooking.service;

import com.busbooking.model.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * Sends account emails over SMTP. Used when MAIL_HOST is set; otherwise {@link LoggingAccountMailer}
 * writes the link to the log.
 */
@Component
@ConditionalOnExpression("'${spring.mail.host:}' != ''")
public class SmtpAccountMailer implements AccountMailer {

    private static final Logger log = LoggerFactory.getLogger(SmtpAccountMailer.class);

    private final JavaMailSender sender;
    private final String from;

    public SmtpAccountMailer(JavaMailSender sender, @Value("${spring.mail.username:}") String from) {
        this.sender = sender;
        this.from = from;
    }

    @Override
    public void sendVerificationLink(User user, String link) {
        SimpleMailMessage message = new SimpleMailMessage();
        if (!from.isBlank()) message.setFrom(from);
        message.setTo(user.getEmail());
        message.setSubject("Verify your H Coach account");
        // No name from the sign-up form here: anyone can register someone else's address.
        message.setText("""
                Hello,

                Open this link to verify your email and activate your H Coach account:
                %s

                The link works for 24 hours. If you did not create this account, ignore this email.
                """.formatted(link));

        Long userId = user.getId();
        Runnable send = () -> {
            try {
                sender.send(message);
                log.info("Sent verification email to user {}", userId);
            } catch (MailException e) {
                // The account is kept: the user can ask for a new link once mail works.
                log.error("Could not send verification email to user {}: {}", userId, e.getMessage());
            }
        };

        // Send only once the account and its token are saved.
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    send.run();
                }
            });
        } else {
            send.run();
        }
    }
}
