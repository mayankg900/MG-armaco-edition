package com.mg.tigerbeats.studio;

import android.view.ViewGroup;
import android.webkit.WebView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import org.junit.Test;
import org.junit.runner.RunWith;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import static org.junit.Assert.*;

@RunWith(AndroidJUnit4.class)
public class StudioLaunchTest {
    @Test public void localStudioLoadsWithRestrictedFileAccess() throws Exception {
        try(ActivityScenario<MainActivity> screen=ActivityScenario.launch(MainActivity.class)) {
            long deadline=android.os.SystemClock.elapsedRealtime()+20000;
            do {
                AtomicReference<String> result=new AtomicReference<>();
                CountDownLatch done=new CountDownLatch(1);
                screen.onActivity(activity->{
                    WebView view=(WebView)((ViewGroup)activity.findViewById(android.R.id.content)).getChildAt(0);
                    assertFalse(view.getSettings().getAllowFileAccess());
                    assertFalse(view.getSettings().getAllowContentAccess());
                    view.evaluateJavascript("location.origin==='https://appassets.androidplatform.net' && typeof executeMasterExport==='function' && AndroidBridge.isAndroidApp()",value->{result.set(value);done.countDown();});
                });
                assertTrue(done.await(3,TimeUnit.SECONDS));
                if("true".equals(result.get()))return;
                Thread.sleep(100);
            }while(android.os.SystemClock.elapsedRealtime()<deadline);
            fail("The packaged studio did not bootstrap on the trusted origin");
        }
    }
}
