package com.mg.tigerbeats.studio;

import org.junit.Test;
import static org.junit.Assert.*;

public class YouTubeNavigationTest {
    @Test public void officialPagesStayInTheBrowser() {
        assertTrue(YouTubeActivity.allowed("https://m.youtube.com/"));
        assertTrue(YouTubeActivity.allowed("https://www.youtube.com/watch?v=abcdefghijk"));
        assertTrue(YouTubeActivity.allowed("https://consent.youtube.com/"));
    }

    @Test public void onlyPublicHttpsYouTubeOriginsCanNavigate() {
        for (String url : new String[]{null, "", "http://m.youtube.com/", "https://youtube.com:84",
                "https://youtube.com.example.org", "https://someone@youtube.com/", "file:///tmp/",
                "https://appassets.androidplatform.net/assets/index.html"})
            assertFalse(YouTubeActivity.allowed(url));
    }
}
