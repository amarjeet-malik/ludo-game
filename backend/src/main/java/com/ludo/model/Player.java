package com.ludo.model;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
public class Player {

    private PlayerColor color;
    private List<Token> tokens;

    public Player(PlayerColor color) {
        this.color = color;
        this.tokens = new ArrayList<>();
        for (int i = 1; i <= 4; i++) {
            String tokenId = color.name().charAt(0) + String.valueOf(i);
            tokens.add(Token.createHomeToken(tokenId, color));
        }
    }

    public boolean hasWon() {
        return tokens.stream().allMatch(t -> t.getState() == TokenState.FINISHED);
    }

    public Token getToken(String tokenId) {
        return tokens.stream()
                .filter(t -> t.getId().equals(tokenId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Token not found: " + tokenId));
    }
}
