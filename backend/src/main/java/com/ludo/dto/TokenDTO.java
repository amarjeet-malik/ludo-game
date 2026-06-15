package com.ludo.dto;

import com.ludo.model.Token;
import com.ludo.model.TokenState;
import lombok.Data;

@Data
public class TokenDTO {
    private String id;
    private String state;
    private int absolutePosition; // -1 if HOME or HOME_STRETCH or FINISHED
    private int homeStretchStep;  // 0 if not in stretch; 1-5 in home column; 6 = finished

    public static TokenDTO from(Token token, int entrySquare) {
        TokenDTO dto = new TokenDTO();
        dto.setId(token.getId());
        dto.setState(token.getState().name());

        if (token.getState() == TokenState.ACTIVE) {
            dto.setAbsolutePosition(token.getAbsolutePosition(entrySquare));
            dto.setHomeStretchStep(0);
        } else if (token.getState() == TokenState.HOME_STRETCH) {
            dto.setAbsolutePosition(-1);
            dto.setHomeStretchStep(token.getProgress() - 51); // progress 52->step1, 56->step5
        } else if (token.getState() == TokenState.FINISHED) {
            dto.setAbsolutePosition(-1);
            dto.setHomeStretchStep(6);
        } else {
            dto.setAbsolutePosition(-1);
            dto.setHomeStretchStep(0);
        }
        return dto;
    }
}
