package com.ludo.engine;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class MoveResult {
    private boolean bonusTurn;    // true if player gets another roll
    private boolean captured;     // true if an opponent token was captured
    private boolean tokenFinished; // true if the moved token reached the center
    private boolean gameWon;      // true if the current player has won
}
