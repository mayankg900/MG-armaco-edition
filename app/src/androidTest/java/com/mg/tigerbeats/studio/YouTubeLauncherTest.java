package com.mg.tigerbeats.studio;

import android.content.Context;
import android.content.Intent;
import android.content.pm.ResolveInfo;
import androidx.test.core.app.ApplicationProvider;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import java.util.HashMap;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;

@RunWith(AndroidJUnit4.class)
public class YouTubeLauncherTest {
    @Test public void oneInstallHasTwoDistinctLauncherTasks() {
        Context context = ApplicationProvider.getApplicationContext();
        Intent launcher = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
            .setPackage(context.getPackageName());
        HashMap<String, String> entries = new HashMap<>();
        for (ResolveInfo info : context.getPackageManager().queryIntentActivities(launcher, 0))
            entries.put(info.activityInfo.name, info.activityInfo.taskAffinity);
        assertEquals(2, entries.size());
        assertTrue(entries.containsKey(MainActivity.class.getName()));
        assertTrue(entries.containsKey(YouTubeActivity.class.getName()));
        assertNotEquals(entries.get(MainActivity.class.getName()), entries.get(YouTubeActivity.class.getName()));
        try (ActivityScenario<YouTubeActivity> screen = ActivityScenario.launch(YouTubeActivity.class)) {
            screen.onActivity(activity -> assertFalse(activity.isFinishing()));
        }
    }
}
