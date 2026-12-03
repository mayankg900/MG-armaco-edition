<!-- coderabbit-ai-generated:v1 -->

# Desktop architecture
Chrome 116+ supports consuming a service worker's tabCapture stream ID in an offscreen document. The toolbar popup identifies the clicked tab. A serialized worker owns commands, browser events and the capture badge. The offscreen page owns the stream, single interactive AudioContext, DSP graph and optional MediaRecorder. Closing a control surface does not own or end capture. Navigation stops the session; restarting Chrome requires another gesture. Switching tabs never retargets automatically.

Captured PCM is already clocked against the video. Changing media speed requires changing the source player, not accumulating or discarding captured PCM. A fixed-latency pitch effect can operate downstream. No URL extraction, network service or content scripts needed for capture. Versioned presets store physical parameters, independent of graph objects. Local storage holds preferences; live session identity comes from the audio host.
