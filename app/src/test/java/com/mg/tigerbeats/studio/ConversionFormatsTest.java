package com.mg.tigerbeats.studio;

import org.junit.Test;
import static org.junit.Assert.*;

public class ConversionFormatsTest {
    @Test public void everyVideoFallbackHonorsSelectedHeight() {
        for (int height : new int[]{360, 480, 720, 1080}) {
            for (String alternative : ConversionFormats.videoSelector(height).split("/")) {
                assertTrue(alternative, alternative.contains("[height<=" + height + "]"));
            }
        }
    }

    @Test public void acceptsLegacyUnspecifiedQualityAndRejectsOtherValues() {
        assertEquals("bestvideo+bestaudio/best", ConversionFormats.videoSelector(0));
        for (int height : new int[]{-1, 1, 4096, Integer.MAX_VALUE}) {
            try { ConversionFormats.videoSelector(height); fail("Unsupported height " + height); }
            catch (IllegalArgumentException expected) { assertEquals(ConversionFailure.UNSUPPORTED_OUTPUT, ConversionFailure.classify(expected)); }
        }
    }
}
