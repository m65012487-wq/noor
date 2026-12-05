import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useReduceMotion } from './ScreenWrapper';

export default function MotionReveal({ visible, children }) {
  const reduceMotion = useReduceMotion();
  const [contentHeight, setContentHeight] = useState(0);
  const height = useRef(new Animated.Value(0)).current;
  const entrance = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const open = visible && contentHeight > 0;
    if (reduceMotion) {
      height.setValue(open ? contentHeight : 0);
      entrance.setValue(open ? 1 : 0);
      return undefined;
    }
    const duration = open ? 340 : 260;
    const animation = Animated.parallel([
      Animated.timing(height, { toValue: open ? contentHeight : 0, duration,
        easing: Easing.out(Easing.cubic), useNativeDriver: false, isInteraction: false }),
      Animated.timing(entrance, { toValue: open ? 1 : 0, duration,
        easing: Easing.out(Easing.cubic), useNativeDriver: true, isInteraction: false }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [visible, contentHeight, reduceMotion, height, entrance]);

  return (
    <Animated.View style={[styles.clip, { height }]} pointerEvents={visible ? 'auto' : 'none'}
      accessibilityElementsHidden={!visible} importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}>
      <View style={styles.measure} onLayout={e => setContentHeight(e.nativeEvent.layout.height)}>
        <Animated.View style={{ opacity: entrance, transform: [{ translateY: entrance.interpolate({
          inputRange: [0, 1], outputRange: [reduceMotion ? 0 : -7, 0],
        }) }] }}>{children}</Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden', alignSelf: 'stretch' },
  measure: { position: 'absolute', left: 0, right: 0, top: 0 },
});
