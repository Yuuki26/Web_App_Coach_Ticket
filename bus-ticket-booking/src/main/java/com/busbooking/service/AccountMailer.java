package com.busbooking.service;

import com.busbooking.model.User;

/** Sends account emails. SMTP when MAIL_HOST is set, otherwise the log. */
public interface AccountMailer {

    void sendVerificationLink(User user, String link);
}
