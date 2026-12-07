import React from 'react';
import { View } from 'react-native';
import Video, { VideoRef, ViewType } from 'react-native-video';

import { styles } from './styles';

// The splash clip's own length (3133ms). onEnd is the real signal for handing
// over; this only backs it up.
const VIDEO_DURATION_MS = 3133;

// If playback never reports onEnd — a decode failure, or the file missing from
// the bundle — the splash would sit there forever and the app would look
// frozen. Hand over anyway shortly after the clip should have finished.
const SAFETY_TIMEOUT_MS = VIDEO_DURATION_MS + 1500;

type AnimatedSplashProps = {
  /** Called once the splash animation has played and the app can be shown. */
  onFinish: () => void;
};

const AnimatedSplash: React.FC<AnimatedSplashProps> = ({ onFinish }) => {
  const videoRef = React.useRef<VideoRef>(null);
  // The player draws an opaque black frame from the moment it mounts until the
  // first decoded frame arrives, which read as a black flash between the native
  // splash and the clip. Keep it transparent until it has something to show, so
  // the backdrop underneath carries those frames instead.
  const [isFirstFrameReady, setIsFirstFrameReady] = React.useState(false);
  // onEnd, the error path and the timeout can all fire; the app must only be
  // revealed once.
  const hasFinishedRef = React.useRef(false);

  const finishOnce = React.useCallback(() => {
    if (hasFinishedRef.current) {
      return;
    }
    hasFinishedRef.current = true;
    onFinish();
  }, [onFinish]);

  React.useEffect(() => {
    const timer = setTimeout(finishOnce, SAFETY_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [finishOnce]);

  return (
    // The wrapper carries the fill and the pointerEvents guard: it paints the
    // backdrop for the frames before playback starts, and keeps taps off the
    // app mounted underneath without relying on <Video> forwarding
    // pointerEvents.
    <View pointerEvents="none" style={styles.overlay}>
      <Video
        ref={videoRef}
        source={require('../../assets/splash.mp4')}
        style={[styles.media, !isFirstFrameReady && styles.mediaHidden]}
        resizeMode="cover"
        // Android only. The default SURFACE view is a SurfaceView: it renders
        // in its own window layer, so it shows through as black and ignores the
        // opacity above. TEXTURE renders in the normal view hierarchy, which is
        // what makes hiding it possible at all.
        viewType={ViewType.TEXTURE}
        // Fires once the first frame is decoded and ready to be drawn.
        onReadyForDisplay={() => setIsFirstFrameReady(true)}
        // A splash must never trap the user: if the clip cannot play, fall
        // straight through rather than stranding them on a frozen frame.
        onEnd={finishOnce}
        onError={finishOnce}
        repeat={false}
        muted
        playInBackground={false}
        controls={false}
        disableFocus
        // The clip is silent anyway, but this stops iOS treating it as an
        // audio session the silent switch should govern.
        ignoreSilentSwitch="ignore"
      />
    </View>
  );
};

export default AnimatedSplash;
