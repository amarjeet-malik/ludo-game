package com.ludo.model;

public enum TokenState {
    HOME,         // In starting yard, not yet on board
    ACTIVE,       // On the main 52-square track
    HOME_STRETCH, // In the private colored home column
    FINISHED      // Reached the center triangle
}
