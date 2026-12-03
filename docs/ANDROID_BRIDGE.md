<!-- coderabbit-ai-generated:v1 -->

# Native bridge inventory

Inbound calls originate in the packaged studio and use Android's JavaScript-interface thread. Playback delegates to ArmacoPlaybackService; conversion runs in ConversionService's single executor. Permission prompts, pickers and preview dialogs require the Activity. Conversion update, picker and playback callbacks use evaluateJavascript with serialized values. This table indexes static call sites; it is not device verification of permission enforcement or thread safety. Legacy no-op methods (folder selection, backup, Google sign-in, hardware Dolby and advice) are not verified features.

| Native entry and payload | Return type | Bundled caller locations (first six) |
|---|---|---|
| previewVideo(String id) | void | youtube-browser.js:85, youtube-browser.js:86 |
| isAndroidApp() | boolean | index.html:11302, index.html:13060, index.html:13061 |
| startNativeConversion(String input, String mode, int bitrate, int quality, String outName) | boolean | index.html:8180, index.html:9579, index.html:10766, index.html:10776 |
| cancelNativeConversion() | void | index.html:10789, index.html:10793 |
| getNativeConversionState() | String | index.html:10857, index.html:10859 |
| getNativeConversionHistory() | String | index.html:10831, index.html:10832 |
| pickNativeMedia(String mediaKind) | void | index.html:10800, index.html:10804 |
| readDeviceSongBase64(String uriStr) | String | index.html:9314, index.html:9323, index.html:10885, index.html:10891 |
| listDeviceSongsJson() | String | index.html:9344, index.html:9352 |
| playDeviceSong(String uriStr, String title, String artist, String queueJson, float speed) | int | index.html:9266, index.html:9269 |
| toggleDeviceSongPlayback() | boolean | index.html:7408, index.html:7409 |
| pauseDeviceSongPlayback() | void | index.html:7464 |
| skipDeviceSong(int direction) | void | index.html:9940, index.html:9941 |
| seekDeviceSong(int positionMs) | void | index.html:7479, index.html:7480 |
| setDeviceSongPlaybackRate(float speed) | void | index.html:9072 |
| setListeningProfile(String profile, int requestId) | boolean | index.html:9097 |
| isLowRamAudioDevice() | boolean | index.html:2763 |
| openPlaybackFilePicker() | void | index.html:10377, index.html:13916, index.html:13918 |
| shareNativeFile(String uriStr, String mime) | boolean | index.html:10809, index.html:10850 |
| beginExport(String name,String mime,long bytes) | String | index.html:7253, index.html:7256 |
| appendExport(String id,String data) | boolean | index.html:7264 |
| finishExport(String id,boolean commit) | boolean | index.html:7266, index.html:7267 |
| setAsDeviceRingtoneBase64(String b64, String title) | boolean | index.html:10465, index.html:10475 |
| searchYouTubeNativeJson(String query) | String | index.html:8136, index.html:8137 |
| searchYouTubeAsync(String query, String callbackId) | void | index.html:8119, index.html:8130 |
| hasDeviceAudioPermission() | boolean | index.html:9345, index.html:9346 |
| requestDeviceAudioPermission() | void | index.html:9347, index.html:9348 |
| getDownloadFolderLabel() | String | index.html:7650, index.html:7676 |
| chooseDownloadFolder() | void | index.html:7671 |
| resetDownloadFolder() | void | index.html:7675 |
| getCacheBytes() | long | index.html:7651 |
| clearAppCache() | boolean | index.html:7681, index.html:7682 |
| createV7LibraryBackup(String json) | boolean | index.html:9877, index.html:9878 |
| pickV7LibraryBackup() | void | index.html:10493, index.html:10494 |
| hasSeenFirstRunTour() | boolean | index.html:7705, index.html:7708, index.html:7710, index.html:7723, index.html:7725, index.html:13076 |
| markFirstRunTourSeen() | void | index.html:7711, index.html:7717, index.html:7719, index.html:7721, index.html:13090, index.html:13091 |
| getFirebaseGoogleUser() | String | index.html:9572, index.html:9573 |
| signInWithGoogle() | void | index.html:9488, index.html:9492 |
| signOutGoogle() | void | index.html:9498 |
| requestMakeItHitAdvice(String payloadJson) | void | index.html:6980, index.html:6985 |
| getConnectedHeadphoneType() | String | index.html:11862, index.html:11863 |
| setHardwareDolbyProfile(boolean enabled) | void | index.html:10395, index.html:10396 |
| stopDeviceSongPlayback(String expectedUri, int expectedRequestId) | boolean | index.html:7885, index.html:7886 |
| requestPinHomeWidget() | void | No direct textual caller found |