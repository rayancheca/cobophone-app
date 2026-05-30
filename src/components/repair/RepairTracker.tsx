import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Line } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '@/theme';
import { useT } from '@/i18n/useT';
import { Badge, Icon, Text } from '@/components/ui';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { actionIcon } from '@/lib/iconography';
import { stageMeta } from '@/lib/stageMeta';
import { formatRelative } from '@/lib/format';
import type { LiveRepairProgress } from '@/hooks/useRepairProgress';
import type { Repair, Stage } from '@/types';

const LINE_Y = 70;
const NODE_R = 17;
const VAN_SIZE = 30;
const PAD_X = 22;

interface RepairTrackerProps {
  repair: Repair;
  progress: LiveRepairProgress;
}

/**
 * The signature repair-tracking visual: a dotted horizontal route with a van
 * driving from stage to stage. Completed nodes glow Volt Lime, the current node
 * pulses Electric Cobalt, and a live countdown ticks to the next stage.
 */
export function RepairTracker({ repair, progress }: RepairTrackerProps) {
  const theme = useTheme();
  const { t, language } = useT();
  const [width, setWidth] = useState(0);

  const nodes: Stage[] = [...progress.scheduledStages, 'completed'];
  const segCount = Math.max(1, nodes.length - 1);
  const currentRouteIndex = progress.isCompleted ? segCount : progress.currentIndex;

  // Continuous progress along the route (0..segCount), incl. partial of current stage.
  let p = currentRouteIndex;
  if (!progress.isCompleted && !progress.isOverridden) {
    const entry = repair.schedule[progress.currentIndex];
    if (entry) {
      const start = new Date(entry.estimatedStart).getTime();
      const end = new Date(entry.estimatedEnd).getTime();
      const frac = end > start ? Math.min(1, Math.max(0, (progress.now.getTime() - start) / (end - start))) : 0;
      p = progress.currentIndex + frac;
    }
  }
  const fraction = Math.min(1, p / segCount);

  const x0 = PAD_X;
  const routeW = Math.max(0, width - PAD_X * 2);

  const reduced = useReducedMotion();
  const prog = useSharedValue(0);
  const bob = useSharedValue(0);
  const pulse = useSharedValue(0);

  useEffect(() => {
    prog.value = reduced ? fraction : withTiming(fraction, { duration: 800, easing: Easing.out(Easing.cubic) });
  }, [fraction, prog, reduced]);

  useEffect(() => {
    if (reduced) return; // honour Reduce Motion: skip the looping bob/pulse
    bob.value = withRepeat(withSequence(withTiming(-3, { duration: 380 }), withTiming(0, { duration: 380 })), -1, true);
    pulse.value = withRepeat(withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [bob, pulse, reduced]);

  const fillStyle = useAnimatedStyle(() => ({ width: prog.value * routeW }));
  const vanStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x0 + prog.value * routeW - VAN_SIZE / 2 }, { translateY: -LINE_Y + bob.value }],
  }));
  const pulseStyle = useAnimatedStyle(() => ({
    opacity: 0.45 * (1 - pulse.value),
    transform: [{ scale: 1 + pulse.value * 0.7 }],
  }));

  const onHoldColor = theme.colors.warning;
  const currentColor = progress.isOnHold ? onHoldColor : theme.colors.primary;

  // Caption: stage name + live ETA / hold reason / completed.
  const caption = progress.isCompleted
    ? t('stageDesc.completed')
    : progress.isOnHold && repair.holdReason
      ? repair.holdReason[language]
      : progress.nextTransitionAt
        ? `${t('repairs.nextUpdate')} ${formatRelative(progress.nextTransitionAt, progress.now, language)}`
        : t('repairs.ready');

  return (
    <View>
      <View
        style={{ height: LINE_Y + NODE_R + 16 }}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={`${t('repairs.trackTitle')}: ${t(`stages.${progress.currentStage}`)}`}
      >
        {routeW > 0 ? (
          <>
            {/* dotted baseline */}
            <Svg width={width} height={LINE_Y + NODE_R + 16} style={{ position: 'absolute' }}>
              <Line
                x1={x0}
                y1={LINE_Y}
                x2={x0 + routeW}
                y2={LINE_Y}
                stroke={theme.colors.border}
                strokeWidth={3}
                strokeDasharray="2 7"
                strokeLinecap="round"
              />
            </Svg>

            {/* filled (driven) portion */}
            <Animated.View style={[{ position: 'absolute', left: x0, top: LINE_Y - 2, height: 4, borderRadius: 2, overflow: 'hidden' }, fillStyle]}>
              <LinearGradient
                colors={theme.colors.primaryGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ flex: 1, width: routeW }}
              />
            </Animated.View>

            {/* nodes */}
            {nodes.map((stage, i) => {
              const cx = x0 + (i * routeW) / segCount;
              const isDone = i < currentRouteIndex;
              const isCurrent = i === currentRouteIndex;
              const bg = isDone
                ? theme.colors.success
                : isCurrent
                  ? currentColor
                  : theme.colors.surfaceSunken;
              const iconColor = isDone || isCurrent ? theme.colors.textOnAccent : theme.colors.textMuted;
              return (
                <View key={stage} style={{ position: 'absolute', left: cx - NODE_R, top: LINE_Y - NODE_R }}>
                  {isCurrent ? (
                    <Animated.View
                      style={[
                        {
                          position: 'absolute',
                          width: NODE_R * 2,
                          height: NODE_R * 2,
                          borderRadius: NODE_R * 2,
                          backgroundColor: currentColor,
                        },
                        pulseStyle,
                      ]}
                    />
                  ) : null}
                  <View
                    style={[
                      {
                        width: NODE_R * 2,
                        height: NODE_R * 2,
                        borderRadius: NODE_R * 2,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: bg,
                        borderWidth: 1.5,
                        borderColor: isDone || isCurrent ? bg : theme.colors.border,
                      },
                      (isDone || isCurrent) && theme.shadows.glow(isCurrent ? currentColor : theme.colors.success),
                    ]}
                  >
                    <Icon name={isDone ? actionIcon.check : stageMeta[stage].icon} size={17} rawColor={iconColor} />
                  </View>
                </View>
              );
            })}

            {/* the van */}
            {!progress.isCompleted ? (
              <Animated.View style={[{ position: 'absolute', left: 0, top: LINE_Y }, vanStyle]}>
                <Icon name={progress.isOnHold ? actionIcon.pause : actionIcon.van} size={VAN_SIZE} rawColor={currentColor} />
              </Animated.View>
            ) : null}
          </>
        ) : null}
      </View>

      {/* caption */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, marginTop: theme.spacing.sm }}>
        <Badge
          label={t(`stages.${progress.currentStage}`)}
          tone={progress.isOnHold ? 'warning' : stageMeta[progress.currentStage].tone}
          dot
        />
        <Text variant="caption" color="textMuted" style={{ flex: 1 }}>
          {caption}
        </Text>
      </View>
    </View>
  );
}
