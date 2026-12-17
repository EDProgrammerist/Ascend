import { useEffect, useState } from 'react';
import { AccessibilityInfo, Image, StyleSheet, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { c } from './theme';

const original = require('../../assets/ascend.png');
const poster = require('../../assets/poster.jpg');
const typing = require('../../assets/typing.mp4');

// Video decoders draw slightly different grays. Feather the studio backdrop
// where its edges meet the page, especially in the smaller PIN layout.
function StudioEdges() {
  return (
    <Svg style={styles.fill} width="100%" height="100%" accessible={false}>
      <Defs>
        <LinearGradient id="studioSides" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor={c.studio} />
          <Stop offset="4%" stopColor={c.studio} stopOpacity={0} />
          <Stop offset="96%" stopColor={c.studio} stopOpacity={0} />
          <Stop offset="100%" stopColor={c.studio} />
        </LinearGradient>
        <LinearGradient id="studioTop" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor={c.studio} />
          <Stop offset="6%" stopColor={c.studio} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#studioSides)" />
      <Rect width="100%" height="100%" fill="url(#studioTop)" />
    </Svg>
  );
}

function TypingLoop() {
  const player = useVideoPlayer(typing, (video) => {
    video.loop = true;
    video.muted = true;
    video.audioMixingMode = 'mixWithOthers';
  });
  // A cached clip can be ready before the view receives its first-frame event.
  const [ready, setReady] = useState(() => player.status === 'readyToPlay');

  useEffect(() => {
    const status = player.addListener('statusChange', (event) => {
      if (event.status === 'error') setReady(false);
      if (event.status === 'readyToPlay') {
        setReady(true);
        if (!player.playing) player.play();
      }
    });
    // The web player needs its video element mounted before it can start.
    player.play();
    return () => status.remove();
  }, [player]);

  return (
    <>
      <VideoView
        player={player}
        nativeControls={false}
        playsInline
        contentFit="cover"
        surfaceType="textureView"
        style={styles.fill}
        onFirstFrameRender={() => setReady(true)}
      />
      {!ready && <Image source={poster} style={styles.fill} />}
    </>
  );
}

export function Mascot({ size, paused }: { size: number; paused: boolean }) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    let pending = true;
    const changes = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      pending = false;
      setReduced(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (pending) setReduced(value);
      })
      .catch(() => {});
    return () => {
      pending = false;
      changes?.remove();
    };
  }, []);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Ascend wearing headphones at a laptop"
      pointerEvents="none"
      style={{ width: size, height: size }}
    >
      {reduced === false && !paused ? (
        <TypingLoop />
      ) : (
        <Image source={reduced ? original : poster} style={styles.fill} />
      )}
      <StudioEdges />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
