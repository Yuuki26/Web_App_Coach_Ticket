-- H Coach: database schema derived from the Spring Boot backend on `main`
-- (bus-ticket-booking/src/main/java/com/busbooking/model). MySQL 8.
--
-- Reference only. The running app creates its tables itself through Hibernate,
-- so keep this file in step with the entities, not the other way round.
-- Enums are stored as text (EnumType.STRING). Money is whole VND.
-- Tables marked [A] also carry the four audit columns from Auditable.
--
-- Difference from the backend as it stands (decided 2026-12-11): users.role has no DRIVER.
-- Seat selection is kept: a coach has seat_rows rows of seats A-D, and each booking lists
-- the seats it holds in booking_seats. There is no seat table: the seat labels are generated
-- in code, and a seat is taken when a CONFIRMED booking of the same trip lists it.
-- The Java code on `main` still has the DRIVER role until it is changed to match.

CREATE DATABASE IF NOT EXISTS hcoach CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hcoach;

-- ---------------------------------------------------------------- accounts

CREATE TABLE users (                                   -- [A]
  id                 BIGINT AUTO_INCREMENT PRIMARY KEY,
  email              VARCHAR(150) NOT NULL UNIQUE,
  password_hash      VARCHAR(100) NOT NULL,
  full_name          VARCHAR(100) NOT NULL,
  phone              VARCHAR(30),
  role               VARCHAR(20)  NOT NULL,            -- CUSTOMER | MANAGER | ADMIN
  status             VARCHAR(30)  NOT NULL,            -- PENDING_VERIFICATION | ACTIVE | DEACTIVATED
  email_verified_at  DATETIME(6),
  last_login_at      DATETIME(6),
  created_at         DATETIME(6)  NOT NULL,
  updated_at         DATETIME(6)  NOT NULL,
  created_by         VARCHAR(150) NOT NULL,
  updated_by         VARCHAR(150) NOT NULL,
  INDEX idx_users_role_status (role, status)
);

CREATE TABLE user_tokens (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id     BIGINT      NOT NULL,
  type        VARCHAR(30) NOT NULL,                    -- REFRESH | EMAIL_VERIFICATION
  token_hash  VARCHAR(64) NOT NULL UNIQUE,
  expires_at  DATETIME(6) NOT NULL,
  used_at     DATETIME(6),
  created_at  DATETIME(6) NOT NULL,
  CONSTRAINT fk_user_tokens_user FOREIGN KEY (user_id) REFERENCES users (id),
  INDEX idx_user_tokens_user_type (user_id, type)
);

-- ------------------------------------------------------- coaches and trips

CREATE TABLE operators (                               -- [A]
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL UNIQUE,
  color       VARCHAR(7)   NOT NULL,
  rating      DOUBLE       NOT NULL,
  hotline     VARCHAR(30),
  email       VARCHAR(150),
  active      BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at  DATETIME(6)  NOT NULL,
  updated_at  DATETIME(6)  NOT NULL,
  created_by  VARCHAR(150) NOT NULL,
  updated_by  VARCHAR(150) NOT NULL
);

CREATE TABLE coaches (                                 -- [A]
  id                BIGINT AUTO_INCREMENT PRIMARY KEY,
  plate_number      VARCHAR(20)  NOT NULL UNIQUE,
  operator_id       BIGINT       NOT NULL,
  type              VARCHAR(20)  NOT NULL,             -- STANDARD | PREMIUM | SLEEPER
  seat_rows         INT          NOT NULL,             -- capacity = seat_rows * 4 (seats A-D per row)
  manufacture_year  INT          NOT NULL,
  status            VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',   -- ACTIVE | MAINTENANCE | RETIRED
  created_at        DATETIME(6)  NOT NULL,
  updated_at        DATETIME(6)  NOT NULL,
  created_by        VARCHAR(150) NOT NULL,
  updated_by        VARCHAR(150) NOT NULL,
  CONSTRAINT fk_coaches_operator FOREIGN KEY (operator_id) REFERENCES operators (id),
  INDEX idx_coaches_operator_status (operator_id, status)
);

CREATE TABLE routes (                                  -- [A]
  id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
  origin               VARCHAR(80)   NOT NULL,
  destination          VARCHAR(80)   NOT NULL,
  origin_station       VARCHAR(120)  NOT NULL,
  destination_station  VARCHAR(120)  NOT NULL,
  distance_km          INT           NOT NULL,
  duration_minutes     INT           NOT NULL,
  from_price           DECIMAL(12,0) NOT NULL,
  popular              BOOLEAN       NOT NULL,
  origin_lat           DOUBLE,
  origin_lng           DOUBLE,
  destination_lat      DOUBLE,
  destination_lng      DOUBLE,
  active               BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at           DATETIME(6)   NOT NULL,
  updated_at           DATETIME(6)   NOT NULL,
  created_by           VARCHAR(150)  NOT NULL,
  updated_by           VARCHAR(150)  NOT NULL,
  UNIQUE KEY uq_routes_cities_stations (origin, destination, origin_station, destination_station)
);

CREATE TABLE trips (                                   -- [A]
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  route_id        BIGINT        NOT NULL,
  coach_id        BIGINT        NOT NULL,
  departure_time  DATETIME(6)   NOT NULL,
  arrival_time    DATETIME(6)   NOT NULL,
  price           DECIMAL(12,0) NOT NULL,
  status          VARCHAR(20)   NOT NULL DEFAULT 'SCHEDULED',  -- SCHEDULED | CANCELLED
  created_at      DATETIME(6)   NOT NULL,
  updated_at      DATETIME(6)   NOT NULL,
  created_by      VARCHAR(150)  NOT NULL,
  updated_by      VARCHAR(150)  NOT NULL,
  CONSTRAINT fk_trips_route FOREIGN KEY (route_id) REFERENCES routes (id),
  CONSTRAINT fk_trips_coach FOREIGN KEY (coach_id) REFERENCES coaches (id),
  INDEX idx_trips_route_departure (route_id, departure_time),
  INDEX idx_trips_coach_departure (coach_id, departure_time),
  INDEX idx_trips_status (status)
);

-- ------------------------------------------------------ promos and bookings

CREATE TABLE promo_codes (                             -- [A]
  id                BIGINT AUTO_INCREMENT PRIMARY KEY,
  code              VARCHAR(30)   NOT NULL UNIQUE,
  description       VARCHAR(200)  NOT NULL,
  discount_percent  INT           NOT NULL,
  valid_from        DATE,
  valid_to          DATE,
  usage_limit       INT,
  used_count        INT           NOT NULL DEFAULT 0,
  min_fare          DECIMAL(12,0),
  active            BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at        DATETIME(6)   NOT NULL,
  updated_at        DATETIME(6)   NOT NULL,
  created_by        VARCHAR(150)  NOT NULL,
  updated_by        VARCHAR(150)  NOT NULL
);

CREATE TABLE bookings (                                -- [A]
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  booking_code    VARCHAR(20)   NOT NULL UNIQUE,
  trip_id         BIGINT        NOT NULL,
  customer_id     BIGINT,                              -- NULL = guest booking
  promo_code_id   BIGINT,
  passenger_name  VARCHAR(100)  NOT NULL,
  email           VARCHAR(150)  NOT NULL,
  phone           VARCHAR(30),
  fare            DECIMAL(12,0) NOT NULL,              -- seat price x number of seats (+ surcharge for the front rows)
  discount        DECIMAL(12,0) NOT NULL,
  tax             DECIMAL(12,0) NOT NULL,
  total           DECIMAL(12,0) NOT NULL,
  payment_method  VARCHAR(20),                         -- CARD | APPLE | GOOGLE | PAYPAL | EWALLET | VIETQR | DIGITAL_WALLET
  status          VARCHAR(20)   NOT NULL DEFAULT 'CONFIRMED',  -- CONFIRMED | CANCELLED
  created_at      DATETIME(6)   NOT NULL,
  updated_at      DATETIME(6)   NOT NULL,
  created_by      VARCHAR(150)  NOT NULL,
  updated_by      VARCHAR(150)  NOT NULL,
  CONSTRAINT fk_bookings_trip     FOREIGN KEY (trip_id)       REFERENCES trips (id),
  CONSTRAINT fk_bookings_customer FOREIGN KEY (customer_id)   REFERENCES users (id),
  CONSTRAINT fk_bookings_promo    FOREIGN KEY (promo_code_id) REFERENCES promo_codes (id),
  INDEX idx_bookings_trip_status (trip_id, status),
  INDEX idx_bookings_email (email),
  INDEX idx_bookings_created_at (created_at)
);

CREATE TABLE booking_seats (                           -- @ElementCollection of the booking
  booking_id  BIGINT       NOT NULL,
  seat_label  VARCHAR(255) NOT NULL,                   -- e.g. 1A, 5C
  CONSTRAINT fk_booking_seats_booking FOREIGN KEY (booking_id) REFERENCES bookings (id)
);

-- ------------------------------------------------ HCMC city buses (OSM import)

CREATE TABLE city_bus_lines (                          -- [A]
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  ref            VARCHAR(20)  NOT NULL,
  name           VARCHAR(200) NOT NULL,
  network        VARCHAR(100) NOT NULL,
  operator       VARCHAR(500),
  opening_hours  VARCHAR(200),
  headway        VARCHAR(50),
  fare           VARCHAR(50),
  fare_vnd       INT,
  colour         VARCHAR(10),
  osm_master_id  BIGINT,
  created_at     DATETIME(6)  NOT NULL,
  updated_at     DATETIME(6)  NOT NULL,
  created_by     VARCHAR(150) NOT NULL,
  updated_by     VARCHAR(150) NOT NULL,
  UNIQUE KEY uq_city_bus_lines_network_ref (network, ref),
  INDEX idx_city_bus_lines_ref (ref)
);

CREATE TABLE city_bus_directions (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  line_id          BIGINT       NOT NULL,
  osm_relation_id  BIGINT       NOT NULL UNIQUE,
  sort_order       INT          NOT NULL,
  name             VARCHAR(200) NOT NULL,
  from_name        VARCHAR(150),
  to_name          VARCHAR(150),
  polyline         LONGTEXT     NOT NULL,
  length_meters    INT          NOT NULL,
  CONSTRAINT fk_city_bus_directions_line FOREIGN KEY (line_id) REFERENCES city_bus_lines (id)
);

CREATE TABLE city_bus_stops (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  osm_node_id  BIGINT       NOT NULL UNIQUE,
  name         VARCHAR(200) NOT NULL,
  lat          DOUBLE       NOT NULL,
  lng          DOUBLE       NOT NULL,
  INDEX idx_city_bus_stops_lat_lng (lat, lng)
);

CREATE TABLE city_bus_direction_stops (                -- join table: direction M:N stop, ordered by seq
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  direction_id  BIGINT NOT NULL,
  stop_id       BIGINT NOT NULL,
  seq           INT    NOT NULL,
  CONSTRAINT fk_cbds_direction FOREIGN KEY (direction_id) REFERENCES city_bus_directions (id),
  CONSTRAINT fk_cbds_stop      FOREIGN KEY (stop_id)      REFERENCES city_bus_stops (id),
  INDEX idx_cbds_direction_seq (direction_id, seq),
  INDEX idx_cbds_stop (stop_id)
);

-- ------------------------------------------------------------------ system

CREATE TABLE audit_log (                               -- no FKs: points at any table by name + id
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  entity_type  VARCHAR(40)   NOT NULL,
  entity_id    BIGINT        NOT NULL,
  action       VARCHAR(20)   NOT NULL,                 -- CREATE | UPDATE | DELETE | RESTORE | CANCEL | ROLE_CHANGE | DEACTIVATE | REACTIVATE
  actor        VARCHAR(150)  NOT NULL,
  details      VARCHAR(1000),
  created_at   DATETIME(6)   NOT NULL,
  INDEX idx_audit_entity (entity_type, entity_id),
  INDEX idx_audit_created_at (created_at)
);
