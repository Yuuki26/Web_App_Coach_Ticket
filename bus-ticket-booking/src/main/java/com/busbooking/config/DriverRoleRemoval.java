package com.busbooking.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * The DRIVER role was dropped. A database made before that may still hold drivers, which can no longer be read, so
 * they are cleared out on start: the sample driver account is deleted and any other driver becomes a customer.
 * It does nothing on a database that is already up to date.
 */
@Component
@Order(0) // before anything that reads users
public class DriverRoleRemoval implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DriverRoleRemoval.class);
    // CONCAT reads the column as text: a column that no longer lists DRIVER refuses a plain comparison with it.
    private static final String SAMPLE_DRIVER = "driver@test.com";

    private final JdbcTemplate jdbc;

    public DriverRoleRemoval(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    @Transactional
    public void run(String... args) {
        removeSampleDriver();
        int changed = jdbc.update("UPDATE users SET role = 'CUSTOMER' WHERE CONCAT(role, '') = 'DRIVER'");
        if (changed > 0) log.info("Turned {} driver account(s) into customer accounts", changed);
        narrowRoleColumn();
    }

    private void removeSampleDriver() {
        List<Long> ids = jdbc.queryForList("SELECT id FROM users WHERE email = ? AND CONCAT(role, '') = 'DRIVER'",
                Long.class, SAMPLE_DRIVER);
        for (Long id : ids) {
            Integer bookings = jdbc.queryForObject("SELECT COUNT(*) FROM bookings WHERE customer_id = ?",
                    Integer.class, id);
            jdbc.update("DELETE FROM user_tokens WHERE user_id = ?", id);
            if (bookings == 0) {
                jdbc.update("DELETE FROM users WHERE id = ?", id);
                log.info("Removed the sample driver account");
            } else { // keep the ticket history, but nobody can log in with the published password
                jdbc.update("UPDATE users SET status = 'DEACTIVATED' WHERE id = ?", id);
                log.info("Switched off the sample driver account, which has bookings");
            }
        }
    }

    /** MySQL may have made the column an ENUM that still lists DRIVER; make it text, as in the schema file. */
    private void narrowRoleColumn() {
        String product = jdbc.execute((ConnectionCallback<String>) c -> c.getMetaData().getDatabaseProductName());
        if (!"MySQL".equals(product)) return;
        List<String> types = jdbc.queryForList("""
                SELECT column_type FROM information_schema.columns
                WHERE table_schema = SCHEMA() AND table_name = 'users' AND column_name = 'role'
                """, String.class);
        if (types.stream().anyMatch(type -> type.contains("DRIVER"))) {
            jdbc.execute("ALTER TABLE users MODIFY role VARCHAR(20) NOT NULL");
            log.info("Removed DRIVER from the role column");
        }
    }
}
