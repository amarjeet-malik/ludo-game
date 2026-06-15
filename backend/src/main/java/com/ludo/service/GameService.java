package com.ludo.service;

import com.ludo.engine.GameEngine;
import com.ludo.engine.MoveResult;
import com.ludo.model.GamePhase;
import com.ludo.model.GameState;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class GameService {

    private final Map<String, GameState> sessions = new ConcurrentHashMap<>();
    private final GameEngine engine = new GameEngine();

    public GameState createGame() {
        String gameId = UUID.randomUUID().toString();
        GameState state = new GameState(gameId);
        sessions.put(gameId, state);
        return state;
    }

    public GameState getGame(String gameId) {
        GameState state = sessions.get(gameId);
        if (state == null) {
            throw new IllegalArgumentException("Game not found: " + gameId);
        }
        return state;
    }

    public GameState rollDice(String gameId) {
        GameState state = getGame(gameId);
        engine.rollDice(state);
        return state;
    }

    public GameState moveToken(String gameId, String tokenId) {
        GameState state = getGame(gameId);
        MoveResult result = engine.applyMove(state, tokenId);
        return state;
    }

    public GameState resetGame(String gameId) {
        GameState state = getGame(gameId);
        GameState fresh = new GameState(gameId);
        sessions.put(gameId, fresh);
        return fresh;
    }
}
