package com.mg.tigerbeats.studio;
import org.junit.Test;
import static org.junit.Assert.*;
public class MediaLinkTest {
    @Test public void discardsTrackingData() {
        assertEquals("https://www.youtube.com/watch?v=abcdefghijk",
            MediaLink.canonical("https://youtu.be/abcdefghijk?t=20"));
    }
    @Test public void acceptsOnlyKnownVideoUrls() {
        for(String value:new String[]{"https://youtube.com.example/watch?v=abcdefghijk","file:///video",
                "https://127.0.0.1/watch?v=abcdefghijk","https://example@youtube.com/watch?v=abcdefghijk",
                "https://youtube.com:8443/watch?v=abcdefghijk","https://youtube.com/playlist?list=abc",
                "https://youtube.com/watch?v=bad%20input","http://youtu.be/abcdefghijk",null})
            assertNull(MediaLink.canonical(value));
    }
}
