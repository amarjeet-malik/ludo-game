package com.ludo.controller;

import com.ludo.dto.GameStateDTO;
import com.ludo.dto.MoveRequest;
import com.ludo.model.GameState;
import com.ludo.service.GameService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/game")
public class GameController {

    private final GameService gameService;

    public GameController(GameService gameService) {
        this.gameService = gameService;
    }

    @PostMapping("/new")
    public ResponseEntity<GameStateDTO> createGame() {
        GameState state = gameService.createGame();
        return ResponseEntity.ok(GameStateDTO.from(state));
    }

    @GetMapping("/{gameId}")
    public ResponseEntity<GameStateDTO> getGame(@PathVariable String gameId) {
        GameState state = gameService.getGame(gameId);
        return ResponseEntity.ok(GameStateDTO.from(state));
    }

    @PostMapping("/{gameId}/roll")
    public ResponseEntity<GameStateDTO> rollDice(@PathVariable String gameId) {
        GameState state = gameService.rollDice(gameId);
        return ResponseEntity.ok(GameStateDTO.from(state));
    }

    @PostMapping("/{gameId}/move")
    public ResponseEntity<GameStateDTO> moveToken(
            @PathVariable String gameId,
            @RequestBody MoveRequest request) {
        GameState state = gameService.moveToken(gameId, request.getTokenId());
        return ResponseEntity.ok(GameStateDTO.from(state));
    }

    @PostMapping("/{gameId}/reset")
    public ResponseEntity<GameStateDTO> resetGame(@PathVariable String gameId) {
        GameState state = gameService.resetGame(gameId);
        return ResponseEntity.ok(GameStateDTO.from(state));
    }

    @ExceptionHandler({IllegalArgumentException.class, IllegalStateException.class})
    public ResponseEntity<String> handleGameError(RuntimeException e) {
        return ResponseEntity.badRequest().body(e.getMessage());
    }
}
