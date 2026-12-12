package com.busbooking;

import com.busbooking.model.Role;
import com.busbooking.model.User;
import com.busbooking.model.UserStatus;
import com.busbooking.service.SmtpAccountMailer;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class SmtpAccountMailerTests {

    private final JavaMailSender sender = mock(JavaMailSender.class);
    private final SmtpAccountMailer mailer = new SmtpAccountMailer(sender, "shop@example.com");
    private final User user = new User("new@example.com", "hash", "Visit spam.example", null,
            Role.CUSTOMER, UserStatus.PENDING_VERIFICATION);

    @Test
    void sendsTheLinkToTheNewUser() {
        mailer.sendVerificationLink(user, "http://localhost:3000/verify-email?token=abc");

        ArgumentCaptor<SimpleMailMessage> sent = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(sender).send(sent.capture());
        assertArrayEquals(new String[]{"new@example.com"}, sent.getValue().getTo());
        assertEquals("shop@example.com", sent.getValue().getFrom());
        assertTrue(sent.getValue().getText().contains("http://localhost:3000/verify-email?token=abc"));
        assertFalse(sent.getValue().getText().contains("spam.example"), "sign-up text must not reach the email");
    }

    @Test
    void aMailServerFailureDoesNotBreakRegistration() {
        doThrow(new MailSendException("server down")).when(sender).send(any(SimpleMailMessage.class));

        assertDoesNotThrow(() -> mailer.sendVerificationLink(user, "http://localhost:3000/verify-email?token=abc"));
    }
}
