package com.ludo.engine;

import com.ludo.model.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Pure game logic — no Spring dependencies.
 * All methods are stateless; they receive and mutate GameState.
 */
public class GameEngine {

    private static final Random RANDOM = new Random();

    /**
     * Rolls the dice for the current player.
     * Enforces the 3-consecutive-sixes rule: on the third consecutive six,
     * the turn is forfeited (consecutiveSixes resets, turn passes).
     *
     * @return the dice value (1-6), or 0 if the turn was forfeited due to triple-six
     */
    public int rollDice(GameState state) {
        if (state.getPhase() != GamePhase.ROLL) {
            throw new IllegalStateException("Cannot roll dice now — phase is " + state.getPhase());
        }

        int roll = RANDOM.nextInt(6) + 1;
        state.setDiceValue(roll);
        state.setDiceRolled(true);

        if (roll == 6) {
            int newConsecutive = state.getConsecutiveSixes() + 1;
            if (newConsecutive == 3) {
                // Triple six — forfeit turn
                state.setConsecutiveSixes(0);
                state.setDiceValue(0);
                state.setValidMoves(List.of());
                state.setPhase(GamePhase.ROLL);
                advanceToNextPlayer(state);
                return 0;
            }
            state.setConsecutiveSixes(newConsecutive);
        } else {
            state.setConsecutiveSixes(0);
        }

        List<String> validMoves = computeValidMoves(state);
        state.setValidMoves(validMoves);

        if (validMoves.isEmpty()) {
            // No valid moves — auto-skip, pass turn to next player
            state.setPhase(GamePhase.ROLL);
            advanceToNextPlayer(state);
        } else {
            state.setPhase(GamePhase.MOVE);
        }

        return roll;
    }

    /**
     * Returns the IDs of tokens that can legally be moved with the current dice value.
     */
    public List<String> computeValidMoves(GameState state) {
        Player player = state.getCurrentPlayerObj();
        int diceValue = state.getDiceValue();
        List<String> movable = new ArrayList<>();

        for (Token token : player.getTokens()) {
            if (canMove(token, diceValue)) {
                movable.add(token.getId());
            }
        }
        return movable;
    }

    private boolean canMove(Token token, int diceValue) {
        return switch (token.getState()) {
            case HOME -> diceValue == 6;
            case ACTIVE, HOME_STRETCH -> {
                int newProgress = token.getProgress() + diceValue;
                // Cannot overshoot the finish square — exact or short roll needed
                yield newProgress <= GameBoard.FINISH_PROGRESS;
            }
            case FINISHED -> false;
        };
    }

    /**
     * Applies a move for the given tokenId in the current player's turn.
     *
     * @return MoveResult describing what happened
     */
    public MoveResult applyMove(GameState state, String tokenId) {
        if (state.getPhase() != GamePhase.MOVE) {
            throw new IllegalStateException("Cannot move token now — phase is " + state.getPhase());
        }
        if (!state.getValidMoves().contains(tokenId)) {
            throw new IllegalArgumentException("Token " + tokenId + " is not a valid move");
        }

        Player player = state.getCurrentPlayerObj();
        Token token = player.getToken(tokenId);
        int diceValue = state.getDiceValue();
        int entrySquare = GameBoard.getEntrySquare(player.getColor());

        boolean captured = false;
        boolean tokenFinished = false;

        if (token.getState() == TokenState.HOME) {
            // Bring token out of yard onto entry square
            token.setState(TokenState.ACTIVE);
            token.setProgress(0);
            // Landing on the entry square: capture any opponent token there (not safe by default — entry squares ARE safe)
            // Entry squares are safe squares so no capture happens here
        } else {
            int newProgress = token.getProgress() + diceValue;
            token.setProgress(newProgress);

            if (newProgress == GameBoard.FINISH_PROGRESS) {
                token.setState(TokenState.FINISHED);
                tokenFinished = true;
            } else if (newProgress >= GameBoard.HOME_STRETCH_START_PROGRESS) {
                token.setState(TokenState.HOME_STRETCH);
            } else {
                token.setState(TokenState.ACTIVE);
                // Check for capture only when landing on main track
                captured = checkAndApplyCapture(state, token, entrySquare);
            }
        }

        // Check if player has won
        boolean gameWon = player.hasWon();
        if (gameWon) {
            state.setWinner(player.getColor());
            state.setPhase(GamePhase.GAME_OVER);
            state.setValidMoves(List.of());
            return new MoveResult(false, captured, tokenFinished, true);
        }

        // Bonus turn if dice was 6
        boolean bonusTurn = diceValue == 6;

        if (bonusTurn) {
            // Player rolls again — reset dice state but keep consecutive sixes counter
            state.setDiceRolled(false);
            state.setDiceValue(0);
            state.setValidMoves(List.of());
            state.setPhase(GamePhase.ROLL);
            // currentPlayer stays the same
        } else {
            advanceToNextPlayer(state);
        }

        return new MoveResult(bonusTurn, captured, tokenFinished, false);
    }

    /**
     * Checks if the moved token lands on opponent token(s) and applies capture.
     * <ul>
     *   <li>Safe squares — never capture; any number of tokens may coexist.</li>
     *   <li>Non-safe — lenient / mobile-style block rule: capture only if exactly <strong>one</strong>
     *       opponent piece occupies the square (pairs or larger stacks coexist).</li>
     * </ul>
     */
    private boolean checkAndApplyCapture(GameState state, Token movedToken, int entrySquare) {
        int landedPosition = movedToken.getAbsolutePosition(entrySquare);
        if (GameBoard.isSafeSquare(landedPosition)) {
            return false;
        }

        List<Token> victims = new ArrayList<>();
        for (Player opponent : state.getOpponents(movedToken.getColor())) {
            int opponentEntry = GameBoard.getEntrySquare(opponent.getColor());
            for (Token opponentToken : opponent.getTokens()) {
                if (opponentToken.getState() == TokenState.ACTIVE) {
                    int opponentPos = opponentToken.getAbsolutePosition(opponentEntry);
                    if (opponentPos == landedPosition) {
                        victims.add(opponentToken);
                    }
                }
            }
        }

        if (victims.size() != 1) {
            return false;
        }

        Token captured = victims.get(0);
        captured.setState(TokenState.HOME);
        captured.setProgress(-1);
        return true;
    }

    /**
     * Moves currentPlayer to the next player in clockwise order (RED→BLUE→GREEN→YELLOW→RED).
     */
    private void advanceToNextPlayer(GameState state) {
        PlayerColor[] order = PlayerColor.values();
        int currentIndex = state.getCurrentPlayer().ordinal();
        int nextIndex = (currentIndex + 1) % order.length;
        state.setCurrentPlayer(order[nextIndex]);
        state.setDiceRolled(false);
        state.setDiceValue(0);
        state.setValidMoves(List.of());
        state.setPhase(GamePhase.ROLL);
    }
}
