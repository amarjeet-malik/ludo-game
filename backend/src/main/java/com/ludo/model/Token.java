package com.ludo.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Token {

    private String id;
    private PlayerColor color;
    private TokenState state;

    /**
     * Unified progress tracker:
     *  -1       = HOME (not on board)
     *   0 - 51  = ACTIVE on main track (relative steps from own entry square)
     *  52 - 56  = HOME_STRETCH (steps into private home column)
     *  57       = FINISHED (reached center triangle)
     */
    private int progress;

    /**
     * Returns the absolute position on the 52-square main track.
     * Only valid when state == ACTIVE.
     */
    public int getAbsolutePosition(int entrySquare) {
        if (state == TokenState.ACTIVE) {
            return (entrySquare + progress) % 52;
        }
        return -1;
    }

    public static Token createHomeToken(String id, PlayerColor color) {
        return new Token(id, color, TokenState.HOME, -1);
    }
}
