import { StyleSheet } from 'react-native';

// Average of the splash clip's first frame. Its backdrop shades from near-white
// at the top to a soft grey at the bottom, so no single value matches every
// edge — this is the closest one tone for the frames before playback starts.
//
// Keep the native splash identical on both platforms: BootSplashBackground in
// Colors.xcassets on iOS, @color/bootsplash_background on Android. Changing
// one without the others brings back a visible flash at the handoff.
export const SPLASH_BACKGROUND = '#D1D9DC';

export const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: SPLASH_BACKGROUND,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    elevation: 100,
  },
  // The clip is 1080x1920 (0.5625) against phone screens nearer 0.45, so
  // "cover" crops a little from the sides instead of letterboxing. The artwork
  // is an abstract swirl with nothing critical at the edges.
  media: {
    ...StyleSheet.absoluteFillObject,
  },
  // Applied until the player reports its first decoded frame, so the overlay's
  // SPLASH_BACKGROUND shows instead of the player's black fill.
  mediaHidden: {
    opacity: 0,
  },
});
