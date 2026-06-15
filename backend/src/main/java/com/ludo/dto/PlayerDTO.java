package com.ludo.dto;

import com.ludo.engine.GameBoard;
import com.ludo.model.Player;
import lombok.Data;

import java.util.List;

@Data
public class PlayerDTO {
    private String color;
    private List<TokenDTO> tokens;

    public static PlayerDTO from(Player player) {
        PlayerDTO dto = new PlayerDTO();
        dto.setColor(player.getColor().name());
        int entrySquare = GameBoard.getEntrySquare(player.getColor());
        dto.setTokens(player.getTokens().stream()
                .map(t -> TokenDTO.from(t, entrySquare))
                .toList());
        return dto;
    }
}
