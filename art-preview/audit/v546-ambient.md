# V5.46 ambient audio candidate
- Main county scene uses its CPU height function, water masks and ESA WorldCover class samples. No WebGL raycast, sound file, network audio or microphone.
- 6-second procedural pink/brown noise buffers, ocean swell and wind LFO, occasional synthetic stereo bird phrases. Bird calls are illustrative, not recordings or species identification.
- Default enabled preference at 52%, actual graph starts only after a gesture. Persist toggle and volume locally; errors do not stop 3D. Audio fades to zero when muted or a subscene is active; background page suspends the graph. Explicit graph cleanup on non-cached page exit.
- Browser speechSynthesis.speaking triggers 32% ducking and suppresses new bird phrases. This branch does not yet contain the proposed LandmarkInfoCard voice-tour module, so its integration is not claimed tested.
- World-unit thresholds adapted to the existing miniature scale; no physical sound-distance claim.
- Unit tests plus actual desktop/mobile-emulated Chromium drawer/AudioContext smoke assertions added. Audible quality, real iOS/Android and release status require separate verification.
