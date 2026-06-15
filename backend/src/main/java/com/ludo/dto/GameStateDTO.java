package com.ludo.dto;

import com.ludo.model.GameState;
import lombok.Data;

import java.util.List;

@Data
public class GameStateDTO {
    private String gameId;
    private String currentPlayer;
    private int diceValue;
    private boolean diceRolled;
    private int consecutiveSixes;
    private List<String> validMoves;
    private List<PlayerDTO> players;
    private String winner;
    private String phase;

    public static GameStateDTO from(GameState state) {
        GameStateDTO dto = new GameStateDTO();
        dto.setGameId(state.getGameId());
        dto.setCurrentPlayer(state.getCurrentPlayer().name());
        dto.setDiceValue(state.getDiceValue());
        dto.setDiceRolled(state.isDiceRolled());
        dto.setConsecutiveSixes(state.getConsecutiveSixes());
        dto.setValidMoves(state.getValidMoves());
        dto.setPlayers(state.getPlayers().stream().map(PlayerDTO::from).toList());
        dto.setWinner(state.getWinner() != null ? state.getWinner().name() : null);
        dto.setPhase(state.getPhase().name());
        return dto;
    }
}
