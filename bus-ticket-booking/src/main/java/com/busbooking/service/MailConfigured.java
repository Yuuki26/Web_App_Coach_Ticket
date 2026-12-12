package com.busbooking.service;

import org.springframework.context.annotation.Condition;
import org.springframework.context.annotation.ConditionContext;
import org.springframework.core.type.AnnotatedTypeMetadata;
import org.springframework.util.StringUtils;

import java.util.stream.Stream;

/** Email can only be sent when MAIL_HOST, MAIL_USERNAME and MAIL_PASSWORD are all filled in. */
class MailConfigured implements Condition {

    @Override
    public boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata) {
        return Stream.of("host", "username", "password")
                .allMatch(key -> StringUtils.hasText(context.getEnvironment().getProperty("spring.mail." + key)));
    }

    /** The opposite: picks the mailer that writes to the log. */
    static class Not extends MailConfigured {
        @Override
        public boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata) {
            return !super.matches(context, metadata);
        }
    }
}
