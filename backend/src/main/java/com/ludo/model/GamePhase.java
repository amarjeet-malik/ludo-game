package com.ludo.model;

public enum GamePhase {
    ROLL,       // Waiting for current player to roll the dice
    MOVE,       // Dice rolled, waiting for player to select a token
    GAME_OVER   // A player has won
}
