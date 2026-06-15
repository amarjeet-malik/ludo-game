package com.ludo.engine;

import com.ludo.model.PlayerColor;

import java.util.Map;
import java.util.Set;

/**
 * Immutable constants describing the Ludo board topology.
 *
 * Main track: 52 squares numbered 0-51 (absolute positions).
 * Each player enters at their fixed entry square and moves clockwise.
 *
 * Token progress encoding (relative steps from own entry square):
 *   -1       HOME (not on board)
 *   0 - 51   ACTIVE on main track
 *  52 - 56   HOME_STRETCH (5 private squares)
 *  57        FINISHED (center triangle)
 */
public final class GameBoard {

    private GameBoard() {}

    public static final int TRACK_LENGTH = 52;
    public static final int HOME_STRETCH_START_PROGRESS = 52;
    public static final int HOME_STRETCH_END_PROGRESS = 56;
    public static final int FINISH_PROGRESS = 57;

    /** Absolute position on the main track where each color's token enters from yard. */
    public static final Map<PlayerColor, Integer> ENTRY_SQUARES = Map.of(
        PlayerColor.RED,    0,
        PlayerColor.BLUE,   13,
        PlayerColor.GREEN,  26,
        PlayerColor.YELLOW, 39
    );

    /**
     * Safe squares (absolute positions) where tokens cannot be captured.
     * 4 start squares + 4 globe squares (8 steps ahead of each start).
     */
    public static final Set<Integer> SAFE_SQUARES = Set.of(0, 8, 13, 21, 26, 34, 39, 47);

    public static int getEntrySquare(PlayerColor color) {
        return ENTRY_SQUARES.get(color);
    }

    public static boolean isSafeSquare(int absolutePosition) {
        return SAFE_SQUARES.contains(absolutePosition);
    }
}
