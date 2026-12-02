package com.mg.tigerbeats.studio;
import org.junit.Test;
import static org.junit.Assert.*;

public class ConversionFailureTest {
    private static ConversionFailure failure(String detail) {
        return ConversionFailure.classify(new Exception(detail));
    }
    @Test public void networkRetriesAreBounded() {
        ConversionFailure f=failure("connection reset by peer");
        assertEquals(1200,f.retryDelay(0,200));
        assertEquals(2200,f.retryDelay(1,200));
        assertEquals(-1,f.retryDelay(2,200));
    }
    @Test public void terminalFailuresWinOverIncidentalNetworkText() {
        String[][] cases={{"HTTP Error 429","RATE_LIMITED"},{"Retry-After: 120","RATE_LIMITED"},
            {"HTTP Error 403","ACCESS_DENIED"},{"PO Token required","CHALLENGE_REQUIRED"},
            {"sign in to confirm your age","RESTRICTED"},{"Requested format is not available","FORMAT_UNAVAILABLE"},
            {"ENOSPC","STORAGE"},{"postprocessing: ffmpeg exited","FFMPEG"}};
        for(String[] c:cases){
            ConversionFailure f=failure(c[0]+"; connection reset");
            assertEquals(c[1],f.name()); assertEquals(-1,f.retryDelay(0,0));
        }
    }
    @Test public void unknownDetailIsNeverEchoedOrRetried() {
        ConversionFailure f=failure("unclassified diagnostic with private fixture detail");
        assertEquals(ConversionFailure.UNKNOWN,f);
        assertFalse(f.diagnostic().contains("fixture")); assertEquals(-1,f.retryDelay(0,0));
    }
}
