package com.ludo.model;

import lombok.Data;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Data
public class GameState {

    private String gameId;
    private List<Player> players;
    private PlayerColor currentPlayer;
    private int diceValue;
    private boolean diceRolled;
    private int consecutiveSixes;
    private List<String> validMoves;
    private GamePhase phase;
    private PlayerColor winner;

    public GameState(String gameId) {
        this.gameId = gameId;
        this.players = new ArrayList<>();
        for (PlayerColor color : PlayerColor.values()) {
            players.add(new Player(color));
        }
        this.currentPlayer = PlayerColor.RED;
        this.diceValue = 0;
        this.diceRolled = false;
        this.consecutiveSixes = 0;
        this.validMoves = Collections.emptyList();
        this.phase = GamePhase.ROLL;
        this.winner = null;
    }

    public Player getPlayerByColor(PlayerColor color) {
        return players.stream()
                .filter(p -> p.getColor() == color)
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("Player not found: " + color));
    }

    public Player getCurrentPlayerObj() {
        return getPlayerByColor(currentPlayer);
    }

    public List<Player> getOpponents(PlayerColor color) {
        return players.stream()
                .filter(p -> p.getColor() != color)
                .toList();
    }
}
