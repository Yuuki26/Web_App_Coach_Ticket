package com.busbooking.controller;

import io.swagger.v3.oas.annotations.Hidden;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;

/** The website is hcoach/, served on its own; the backend's front door sends visitors there. */
@Hidden // not part of the API
@RestController
public class SiteRedirectController {

    private final URI site;

    public SiteRedirectController(@Value("${app.public-url}") String site) {
        this.site = URI.create(site);
    }

    @GetMapping("/")
    public ResponseEntity<Void> home() {
        return ResponseEntity.status(HttpStatus.FOUND).location(site).build();
    }
}
