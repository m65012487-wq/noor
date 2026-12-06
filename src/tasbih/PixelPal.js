import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Animated, Easing, Modal, PanResponder, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { useReduceMotion } from '../components/ScreenWrapper';
import { TAB_ISLAND } from '../components/GlassTabBar';
import { COLORS } from '../constants/theme';
import { COLS, OBJECT_ANIM, ROWS, Sprite, useSproutColors, WALKERS } from './sproutArt';
import { useAppearance } from '../utils/AppearanceContext';
import { hapticLight } from '../utils/haptics';
import { useLang } from '../i18n/LanguageContext';
import useTasbih from './useTasbih';
import TasbihScreen from './TasbihScreen';
import Text from '../components/AppText';
import { isFridayNow } from '../utils/prayerWindow';
import { useAppSettings } from '../utils/AppSettingsContext';

// Вход в «Сад тасбиха» — пиксельный спутник без единой подписи: проросшее
// семечко или росток-малыш, как выбрано в настройках оформления. При
// открытии приложения он выпрыгивает из-за таб-бара, приземляется на его верхнюю
// кромку в случайном месте и дальше живёт: ходит по кромке, замирает, моргает
// (у семечка вздрагивает листок), иногда подпрыгивает. Человек нажимает на него
// из любопытства и сам открывает сад. Рисунок и цвета — в sproutArt.js.
//
// Слой лежит поверх всего экрана и касаний не забирает — ловит их только сам
// зверёк. Всё, что ниже верхней кромки таб-бара, обрезается: зверёк не виден,
// пока не выпрыгнул, и не перекрывает иконки. Движения — нативный драйвер, только
// transform и opacity; смену кадров и выбор следующего шага ведут таймеры.

// Пиксель в пунктах и размер кадра. Сам рисунок и кадры — в sproutArt.js:
// тот же росток сопровождает в обучении.
const PX = 4;
const SPRITE_W = COLS * PX;
const SPRITE_H = ROWS * PX;

// Ходьба и повадки.
const STEP_MS = 1000 / 6;                // смена кадров ходьбы
const WALK_SPEED = 26;                   // пунктов в секунду
const WALK_MIN = 30;
const WALK_MAX = 110;
const BLINK_EVERY = [3000, 6000];
const BLINK_MS = 150;
const HOP_IDLE = 13;                     // высота прыжка на месте
const HOP_JOY = 22;                      // радостный прыжок после нажатия
// Вход: экран успевает появиться, и зверёк выпрыгивает на глазах.
const ENTER_DELAY_MS = 600;
const ENTER_PEAK = 46;
const HIDE_Y = SPRITE_H + 2;             // целиком ниже кромки
// Если приложение пролежало в фоне дольше этого, зверёк входит заново.
const AWAY_MS = 5 * 60 * 1000;
// Верхняя кромка острова ровная только между его скруглёнными краями; ноги
// ростка и донце семечка (пиксели 3…8 из 12) не должны выходить за эту часть.
const FOOT_L = 3 * PX;
const FOOT_R = 9 * PX;
const EDGE_MARGIN = 4;
const SHADOW = { w: 28, h: 6, opacity: 0.25 };
// Придавленный росток: вдвое ниже и на 40 % шире.
const PRESS_SCALE_Y = 0.5;
const PRESS_SCALE_X = 1.4;
const EMBER_SIZE = 8;
const BEAT_MS = 1800;
const GLOW = 64;
// Перетаскивание: сколько держать палец, чтобы взять; на сколько он
// приподнимается над пальцем; наибольший наклон маятника в градусах.
const HOLD_MS = 260;
const LIFT = 10;
const SWING = 22;

const rand = (from, to) => from + Math.random() * (to - from);

function timing(value, toValue, duration, easing = Easing.linear) {
  return Animated.timing(value, { toValue, duration, easing, useNativeDriver: true, isInteraction: false });
}

// Значения анимации создаются один раз на вход. y — сдвиг вверх/вниз от кромки
// (0 — стоит, меньше нуля — в воздухе), sq — сжатие в приседе, fade — только для
// «уменьшения движения».
function makeMotion(startX) {
  return {
    start: startX,
    x: new Animated.Value(startX),
    y: new Animated.Value(HIDE_Y),
    sq: new Animated.Value(0),
    // Придавленность раскрытым расписанием: 0 — обычный, 1 — сплющен.
    press: new Animated.Value(0),
    fade: new Animated.Value(1),
    // Наклон в градусах (покачивание фонаря от нажатия) и дыхание его света.
    tilt: new Animated.Value(0),
    // Отклик на нажатие — свой наклон поверх покачивания: общий Value
    // остановил бы петлю покачивания насовсем.
    tiltPress: new Animated.Value(0),
    glow: new Animated.Value(0),
  };
}

// Прыжок: присед, взлёт, падение (Easing.in — как под тяжестью) и приземление
// с пружинкой сжатия.
function makeHop(m, height) {
  const up = 110 + height * 6;
  return Animated.sequence([
    timing(m.sq, 1, 60, Easing.out(Easing.quad)),
    Animated.parallel([
      timing(m.y, -height, up, Easing.out(Easing.quad)),
      timing(m.sq, 0, up, Easing.out(Easing.quad)),
    ]),
    timing(m.y, 0, up, Easing.in(Easing.quad)),
    timing(m.sq, 1, 50, Easing.out(Easing.quad)),
    timing(m.sq, 0, 110, Easing.out(Easing.quad)),
  ]);
}

// Выпрыгивание из-за таб-бара: высокий прыжок снизу, падение на кромку и
// маленький подскок пружинкой.
function makeEnter(m) {
  return Animated.sequence([
    timing(m.y, -ENTER_PEAK, 420, Easing.out(Easing.cubic)),
    timing(m.y, 0, 300, Easing.in(Easing.quad)),
    makeHop(m, 11),
  ]);
}

// Тёплая точка над макушкой: есть зёрна для посадки.
const Ember = memo(function Ember({ reduceMotion }) {
  const [beat] = useState(() => new Animated.Value(0));
  const style = useMemo(() => ({
    opacity: beat.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }),
  }), [beat]);
  useEffect(() => {
    if (reduceMotion) { beat.setValue(1); return undefined; }
    // Петля начинается и кончается в одном значении: Animated.loop перед каждым
    // витком возвращает его к стартовому.
    const loop = Animated.loop(Animated.sequence([
      timing(beat, 1, BEAT_MS / 2, Easing.inOut(Easing.sin)),
      timing(beat, 0, BEAT_MS / 2, Easing.inOut(Easing.sin)),
    ]));
    loop.start();
    return () => loop.stop();
  }, [beat, reduceMotion]);
  return <Animated.View pointerEvents="none" style={[styles.ember, style]} />;
});

// Сам зверёк: выпрыгивание, прогулка по кромке, моргание, прыжки, нажатие.
// active — приложение на экране, вкладка в фокусе, сад не открыт.
// character — кто на кромке: семечко и росток ходят, фонарь стоит на месте.
const Pal = memo(function Pal({ place, colors, character, hasGift, friday, active, squashed, pressDelay,
  pressMs, releaseMs, reduceMotion, label, hint, onOpen }) {
  const walker = WALKERS.has(character);
  const [motion] = useState(() => makeMotion(rand(place.minX, place.maxX)));
  const [landed, setLanded] = useState(false);
  const [base, setBase] = useState('idle');
  const [blink, setBlink] = useState(false);
  const [facing, setFacing] = useState(1);
  // squashed — расписание раскрывается или раскрыто: росток замирает.
  // pressed — край расписания дошёл до макушки: росток сплющен.
  const [pressed, setPressed] = useState(false);
  const pos = useRef(motion.start);
  const walking = useRef(false);
  const hop = useRef(null);
  const squashedRef = useRef(squashed);
  // Вход начался под уже раскрытым расписанием — росток выходит сплющенным.
  const enterFlat = useRef(false);
  const wasSquashed = useRef(squashed);
  const lastPressed = useRef(pressed);
  const timings = useRef({ pressDelay, pressMs, releaseMs });
  // held — спутника держат пальцем или он падает после того, как отпустили:
  // прогулка, моргание и жизнь предмета на это время останавливаются.
  const [held, setHeld] = useState(false);
  const heldRef = useRef(false);
  const landedRef = useRef(false);
  const tapRef = useRef(null);
  const placeRef = useRef(place);
  const awake = active && !held;
  const { minX, maxX } = place;

  // Таймингам хода края хватает последнего значения: экран пересчитывает их
  // при каждой перерисовке, а перезапускать из-за этого анимации незачем.
  useEffect(() => {
    squashedRef.current = squashed;
    timings.current = { pressDelay, pressMs, releaseMs };
    landedRef.current = landed;
    placeRef.current = place;
  });

  // isInteraction: false — иначе InteractionManager ждал бы конца входа.
  useEffect(() => {
    const { y, sq, fade, tilt } = motion;
    setLanded(false);
    sq.setValue(0);
    tilt.setValue(0);
    y.setValue(reduceMotion ? 0 : HIDE_Y);
    fade.setValue(reduceMotion ? 0 : 1);
    let animation = null;
    const timer = setTimeout(() => {
      // Расписание уже раскрыто — над кромкой лежит его край, и прыгать
      // некуда: росток выходит снизу сразу сплющенным.
      enterFlat.current = squashedRef.current;
      if (enterFlat.current) setPressed(true);
      // Фонарь входит так же, как семечко: выпрыгивает из-за таб-бара.
      animation = reduceMotion ? timing(fade, 1, 300)
        : enterFlat.current ? timing(y, 0, 280, Easing.out(Easing.quad))
        : makeEnter(motion);
      animation.start(({ finished }) => { if (finished) setLanded(true); });
    }, reduceMotion ? 0 : ENTER_DELAY_MS);
    return () => { clearTimeout(timer); animation?.stop(); };
  }, [motion, reduceMotion]);

  // Край расписания идёт сверху, как пресс. Росток сплющивается не сразу, а
  // в миг касания — экран знает, когда край дойдёт до макушки (pressDelay).
  // Если край уже внизу (росток только вышел), сплющен сразу. Раскрыли
  // посреди прыжка входа — сплющится в миг приземления, а не в воздухе.
  useEffect(() => {
    const falling = squashed && !wasSquashed.current && landed;
    wasSquashed.current = squashed;
    if (!landed) { setPressed(squashed && enterFlat.current); return undefined; }
    if (!falling) { setPressed(squashed); return undefined; }
    const timer = setTimeout(() => setPressed(true), timings.current.pressDelay);
    return () => clearTimeout(timer);
  }, [squashed, landed]);

  // Сплющивание идёт вровень с ходом края, а дальше росток пружинит под ним —
  // только ниже, не выше: из-под края он не выпирает. Отпустило — расправляется
  // вслед за уходящим краем, на миг вытягивается выше обычного и успокаивается.
  useEffect(() => {
    const { press } = motion;
    const changed = lastPressed.current !== pressed;
    lastPressed.current = pressed;
    // Без перехода (вход, смена «уменьшения движения») — сразу в нужную форму.
    if (!changed || !landed || reduceMotion) { press.setValue(pressed ? 1 : 0); return undefined; }
    const { pressMs: inMs, releaseMs: outMs } = timings.current;
    const anim = pressed
      ? Animated.sequence([
        timing(press, 1, inMs, Easing.out(Easing.cubic)),
        timing(press, 1.3, 90, Easing.out(Easing.quad)),
        timing(press, 1, 150, Easing.inOut(Easing.quad)),
        timing(press, 1.1, 80, Easing.out(Easing.quad)),
        timing(press, 1, 130, Easing.inOut(Easing.quad)),
      ])
      : Animated.sequence([
        timing(press, 0, outMs, Easing.in(Easing.cubic)),
        timing(press, -0.36, 110, Easing.out(Easing.quad)),
        timing(press, 0.12, 150, Easing.inOut(Easing.quad)),
        timing(press, 0, 120, Easing.inOut(Easing.quad)),
      ]);
    anim.start();
    return () => anim.stop();
  }, [pressed, landed, reduceMotion, motion]);

  const playHop = useCallback(height => {
    hop.current?.stop();
    hop.current = makeHop(motion, height);
    hop.current.start();
  }, [motion]);

  // Прогулка: идти, постоять, подпрыгнуть — и снова. Всё на таймерах и нативных
  // анимациях, при потере активности гасится целиком.
  useEffect(() => {
    if (!walker || !landed || !awake || reduceMotion || squashed) return undefined;
    let timer = null;
    let steps = null;
    let walk = null;
    const later = (fn, ms) => { timer = setTimeout(fn, ms); };

    const pickTarget = () => {
      const from = pos.current;
      const clamp = v => Math.min(maxX, Math.max(minX, v));
      let dir = Math.random() < 0.5 ? -1 : 1;
      let to = clamp(from + dir * rand(WALK_MIN, WALK_MAX));
      if (Math.abs(to - from) < WALK_MIN / 2) {
        dir = -dir;
        to = clamp(from + dir * rand(WALK_MIN, WALK_MAX));
      }
      return Math.abs(to - from) < WALK_MIN / 2 ? null : to;
    };

    const next = () => {
      const roll = Math.random();
      const to = roll < 0.55 ? pickTarget() : null;
      if (to != null) {
        const from = pos.current;
        setFacing(to < from ? -1 : 1);
        walking.current = true;
        setBase('walkA');
        steps = setInterval(() => setBase(f => (f === 'walkA' ? 'walkB' : 'walkA')), STEP_MS);
        walk = timing(motion.x, to, (Math.abs(to - from) / WALK_SPEED) * 1000);
        walk.start(({ finished }) => {
          if (!finished) return;
          pos.current = to;
          walking.current = false;
          clearInterval(steps);
          setBase('idle');
          later(next, rand(700, 1800));
        });
      } else if (roll < 0.75) {
        playHop(HOP_IDLE);
        later(next, rand(1100, 2200));
      } else {
        later(next, rand(900, 2400));
      }
    };

    later(next, rand(500, 1200));
    return () => {
      clearTimeout(timer);
      clearInterval(steps);
      if (walking.current) motion.x.stopAnimation(v => { pos.current = v; });
      walk?.stop();
      walking.current = false;
      hop.current?.stop();
      motion.y.setValue(0);
      motion.sq.setValue(0);
      setBase('idle');
    };
  }, [walker, landed, awake, reduceMotion, squashed, motion, minX, maxX, playHop]);

  // Жизнь предмета на месте: кадры по кругу (полотнище, пламя), покачивание и
  // дыхание света фонаря. При «Уменьшении движения» предмет стоит неподвижно.
  useEffect(() => {
    if (walker || !landed || !awake || squashed || reduceMotion) return undefined;
    const anim = OBJECT_ANIM[character];
    let timer = null;
    let i = 0;
    if (anim) {
      const step = () => {
        i = anim.random ? Math.floor(Math.random() * anim.frames.length) : (i + 1) % anim.frames.length;
        setBase(anim.frames[i]);
        timer = setTimeout(step, rand(anim.ms[0], anim.ms[1]));
      };
      timer = setTimeout(step, anim.ms[0]);
    }
    const loops = [];
    if (character === 'lantern') {
      loops.push(Animated.loop(Animated.sequence([
        timing(motion.glow, 1, 1100, Easing.inOut(Easing.sin)),
        timing(motion.glow, 0, 1100, Easing.inOut(Easing.sin)),
      ])));
    }
    loops.forEach(loop => loop.start());
    return () => {
      clearTimeout(timer);
      loops.forEach(loop => loop.stop());
      motion.tilt.setValue(0);
      setBase('idle');
    };
  }, [walker, landed, awake, squashed, reduceMotion, character, motion]);

  // Моргание (у семечка — вздрагивает листок) — на стоянке, раз в 3–6
  // секунд; на ходу пропускаем.
  useEffect(() => {
    if (!walker || !landed || !awake || squashed) return undefined;
    let timer = null;
    const schedule = () => {
      timer = setTimeout(() => {
        if (walking.current) { schedule(); return; }
        setBlink(true);
        timer = setTimeout(() => { setBlink(false); schedule(); }, BLINK_MS);
      }, rand(BLINK_EVERY[0], BLINK_EVERY[1]));
    };
    schedule();
    return () => { clearTimeout(timer); setBlink(false); };
  }, [walker, landed, awake, squashed]);

  // У предметов нет кадров моргания и сплющивания: их сжимает transform.
  // В руке семечко вскидывает листки, а росток радуется.
  const frame = !walker ? base : held ? 'happy' : pressed ? 'squish' : blink && base === 'idle' ? 'blink' : base;

  const palStyle = useMemo(() => ({ transform: [{ translateX: motion.x }] }), [motion]);
  const bodyStyle = useMemo(() => ({
    opacity: motion.fade,
    transform: [
      { translateY: motion.y },
      { rotate: Animated.add(motion.tilt, motion.tiltPress).interpolate({ inputRange: [-90, 90], outputRange: ['-90deg', '90deg'] }) },
      // Присед и придавленность перемножаются: повторять ключ scale в
      // transform нельзя.
      // press выходит за 0…1 в пружинке: интерполяция продолжает линию.
      { scaleX: Animated.multiply(
        motion.sq.interpolate({ inputRange: [0, 1], outputRange: [1, 1.14] }),
        motion.press.interpolate({ inputRange: [0, 1], outputRange: [1, PRESS_SCALE_X] })) },
      { scaleY: Animated.multiply(
        motion.sq.interpolate({ inputRange: [0, 1], outputRange: [1, 0.84] }),
        motion.press.interpolate({ inputRange: [0, 1], outputRange: [1, PRESS_SCALE_Y] })) },
    ],
  }), [motion]);
  const glowStyle = useMemo(() => ({
    opacity: motion.glow.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.24] }),
  }), [motion]);
  // Тень появляется, когда зверёк уже над кромкой, и сжимается в прыжке.
  const shadowStyle = useMemo(() => ({
    opacity: motion.y.interpolate({
      inputRange: [-200, 0, 6], outputRange: [SHADOW.opacity, SHADOW.opacity, 0], extrapolate: 'clamp',
    }),
    transform: [{ scale: motion.y.interpolate({ inputRange: [-60, 0], outputRange: [0.65, 1], extrapolate: 'clamp' }) }],
  }), [motion]);

  const press = () => {
    hapticLight();
    // Под краем расписания прыгать некуда. Предмет вместо прыжка качнётся.
    if (!reduceMotion && !squashed) {
      if (walker) playHop(HOP_JOY);
      else {
        hop.current?.stop();
        hop.current = Animated.sequence([
          timing(motion.tiltPress, 7, 80, Easing.out(Easing.quad)),
          timing(motion.tiltPress, -5, 110, Easing.inOut(Easing.quad)),
          timing(motion.tiltPress, 2, 100, Easing.inOut(Easing.quad)),
          timing(motion.tiltPress, 0, 100, Easing.inOut(Easing.quad)),
        ]);
        hop.current.start();
      }
    }
    onOpen();
  };
  tapRef.current = press;

  // Перетаскивание. Взять — долгое нажатие (HOLD_MS): обычное касание
  // по-прежнему открывает сад, а свайп по экрану не хватает спутника случайно.
  // Пока его несут, он висит под пальцем и качается вслед за движением, как
  // маятник. Отпустили — падает на кромку таб-бара под этим местом и
  // приземляется с подскоком: посреди экрана он не остаётся и не закрывает
  // расписание. Дальше гуляет уже оттуда.
  //
  // Анимации идут нативным драйвером, и значения из них назад не читаются
  // (stopAnimation отдаёт их асинхронно): положение хранит сам жест в drag.
  const drag = useRef({ timer: null, settle: null, fall: null, falling: false, ready: false,
    moved: false, x0: 0, x: 0, y: 0 }).current;
  useEffect(() => () => {
    clearTimeout(drag.timer);
    clearTimeout(drag.settle);
    drag.fall?.stop();
  }, [drag]);
  const pan = useMemo(() => {
    const clampX = v => Math.min(placeRef.current.width - SPRITE_W, Math.max(0, v));
    const pickUp = () => {
      drag.timer = null;
      drag.ready = false;
      hop.current?.stop();
      motion.tiltPress.setValue(0);
      heldRef.current = true;
      setHeld(true);
      hapticLight();
      // Стоял на месте — его место известно сразу; шёл — ждём, где остановился.
      if (!walking.current) { drag.x0 = pos.current; drag.x = pos.current; drag.y = 0; drag.ready = true; }
      motion.x.stopAnimation(v => {
        if (drag.ready || !heldRef.current) return;
        drag.x0 = v; drag.x = v; drag.y = 0; drag.ready = true;
      });
    };
    const drop = () => {
      clearTimeout(drag.settle);
      if (!heldRef.current || drag.falling) return;
      const { minX: lo, maxX: hi } = placeRef.current;
      const to = Math.min(hi, Math.max(lo, drag.x));
      const done = () => {
        drag.falling = false;
        drag.fall = null;
        pos.current = to;
        heldRef.current = false;
        setHeld(false);
      };
      if (reduceMotion) {
        motion.x.setValue(to); motion.y.setValue(0); motion.tilt.setValue(0);
        done();
        return;
      }
      drag.falling = true;
      // Время падения растёт как корень из высоты — как под тяжестью.
      const fall = 160 + Math.sqrt(Math.max(0, -drag.y)) * 22;
      drag.fall = Animated.sequence([
        Animated.parallel([
          timing(motion.y, 0, fall, Easing.in(Easing.quad)),
          timing(motion.x, to, fall, Easing.out(Easing.quad)),
          timing(motion.tilt, 0, fall, Easing.out(Easing.quad)),
        ]),
        timing(motion.sq, 1, 50, Easing.out(Easing.quad)),
        timing(motion.sq, 0, 140, Easing.out(Easing.quad)),
      ]);
      drag.fall.start(({ finished }) => {
        if (!finished) { motion.x.setValue(to); motion.y.setValue(0); motion.tilt.setValue(0); motion.sq.setValue(0); }
        else hapticLight();
        done();
      });
    };
    return PanResponder.create({
      // Падающего не ловим: касание дождётся приземления.
      onStartShouldSetPanResponder: () => landedRef.current && !drag.falling,
      onPanResponderGrant: () => {
        drag.moved = false;
        // Под раскрытым расписанием спутник придавлен: взять нельзя, только нажать.
        drag.timer = squashedRef.current ? null : setTimeout(pickUp, HOLD_MS);
      },
      onPanResponderMove: (_e, g) => {
        if (!heldRef.current) {
          if (Math.abs(g.dx) > 8 || Math.abs(g.dy) > 8) { drag.moved = true; clearTimeout(drag.timer); drag.timer = null; }
          return;
        }
        // Расписание раскрыли, пока спутник в руке, — он падает на место.
        if (squashedRef.current) { drop(); return; }
        if (!drag.ready) return;
        const top = -(placeRef.current.barTop - SPRITE_H);
        drag.x = clampX(drag.x0 + g.dx);
        drag.y = Math.max(top, Math.min(0, g.dy - LIFT));
        motion.x.setValue(drag.x);
        motion.y.setValue(drag.y);
        motion.tilt.setValue(Math.max(-SWING, Math.min(SWING, -g.vx * 14)));
        // Палец замер — маятник успокаивается.
        clearTimeout(drag.settle);
        drag.settle = setTimeout(() => { if (heldRef.current && !drag.falling) timing(motion.tilt, 0, 180, Easing.out(Easing.quad)).start(); }, 90);
      },
      onPanResponderRelease: () => {
        const tap = !drag.moved && !heldRef.current;
        clearTimeout(drag.timer);
        drag.timer = null;
        if (heldRef.current) drop();
        else if (tap) tapRef.current?.();
      },
      onPanResponderTerminate: () => {
        clearTimeout(drag.timer);
        drag.timer = null;
        if (heldRef.current) drop();
      },
      // Пока спутник в руке, жест у экрана не отдаём (прокрутка, смена вкладки).
      onPanResponderTerminationRequest: () => !heldRef.current,
    });
  }, [motion, reduceMotion, drag]);

  return (
    <Animated.View pointerEvents="box-none" style={[styles.pal, { top: place.barTop - SPRITE_H }, palStyle]}>
      <Animated.View pointerEvents="none" style={[styles.shadow, shadowStyle]} />
      <Animated.View pointerEvents={landed ? 'box-none' : 'none'} style={[styles.body, bodyStyle]}>
        {/* Тёплый ореол вокруг пламени фонаря. */}
        {character === 'lantern' ? <Animated.View pointerEvents="none" style={[styles.glow, glowStyle]} /> : null}
        {/* Зона нажатия шире рисунка; вниз — без запаса, там таб-бар. Под
            раскрытым расписанием и вверх без запаса: там его последняя строка. */}
        <View {...pan.panHandlers} hitSlop={{ top: squashed ? 0 : 18, left: 14, right: 14, bottom: 0 }}
          accessible accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint}
          // iOS VoiceOver шлёт onAccessibilityTap, Android TalkBack — действие activate.
          onAccessibilityTap={press} accessibilityActions={[{ name: 'activate' }]}
          onAccessibilityAction={e => { if (e.nativeEvent.actionName === 'activate') press(); }}
          style={StyleSheet.absoluteFill}>
          <View style={{ transform: [{ scaleX: facing }] }}>
            <Sprite frame={frame} colors={colors} character={character} />
          </View>
        </View>
        {/* Огонёк над макушкой упёрся бы в край расписания — пока оно раскрыто, его нет. */}
        {hasGift && landed && !squashed ? <Ember reduceMotion={reduceMotion} /> : null}
        {/* В пятницу росток напоминает о салавате Пророку ﷺ: облачко у плеча. */}
        {friday && landed && !squashed ? (
          <View pointerEvents="none" style={styles.bubble}><Text style={styles.bubbleText}>ﷺ</Text></View>
        ) : null}
      </Animated.View>
    </Animated.View>
  );
});

// Мемоизирован и без пропсов: обновляется только вместе с состоянием тасбиха,
// языком и схемой, а не с каждым тиком часов главного экрана.
// pressDelay — через сколько после раскрытия край расписания коснётся макушки;
// pressMs — сколько он ещё идёт до конца, сплющивая ростка; releaseMs — за
// сколько при закрытии край поднимается выше макушки. Считает экран.
export default memo(function PixelPal({ squashed = false, pressDelay = 320, pressMs = 100, releaseMs = 110, azkarNotificationKey, azkarNotificationPeriod, onAzkarOpened, azkarPeriod }) {
  const { state, error } = useTasbih();
  const { t } = useLang();
  const reduceMotion = useReduceMotion();
  const focused = useIsFocused();
  const [open, setOpen] = useState(false);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  // Модальное окно на iOS живёт в своём UIWindow, и внутри него отступы
  // безопасной зоны приходится передать явно — иначе шапка экрана лезет
  // под вырез.
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const layer = useRef(null);
  const [frame, setFrame] = useState(null);
  const [entryKey, setEntryKey] = useState(0);

  // Положение слоя в окне: по нему считаем, где верх таб-бара и края острова.
  const measure = () => {
    layer.current?.measureInWindow((x, y, w, h) => {
      if (!w || !h) return;
      setFrame(prev => (prev && Math.abs(prev.y - y) < 0.5 && Math.abs(prev.w - w) < 0.5 && Math.abs(prev.h - h) < 0.5
        ? prev : { y, w, h }));
    });
  };

  // Вернулись в приложение после долгой паузы — зверёк выпрыгивает заново.
  useEffect(() => {
    let leftAt = null;
    const sub = AppState.addEventListener('change', status => {
      setAppActive(status === 'active');
      if (status === 'active') {
        if (leftAt != null && Date.now() - leftAt >= AWAY_MS) setEntryKey(k => k + 1);
        leftAt = null;
      } else if (leftAt == null) {
        leftAt = Date.now();
      }
    });
    return () => sub.remove();
  }, []);

  const enabled = !!state || !!error;
  // barTop — верх острова в координатах слоя; minX/maxX — где могут стоять
  // ноги, чтобы не сойти с ровной части кромки.
  const place = useMemo(() => {
    if (!frame) return null;
    const islandW = Math.min(frame.w - TAB_ISLAND.sideGap * 2, TAB_ISLAND.maxWidth);
    const left = (frame.w - islandW) / 2;
    const edge = TAB_ISLAND.height / 2 + EDGE_MARGIN;
    const minX = left + edge - FOOT_L;
    return {
      barTop: Math.max(0, floorY(height, insets.bottom) - frame.y),
      minX,
      maxX: Math.max(minX, left + islandW - edge - FOOT_R),
      // Ширина слоя: дальше неё спутника не утащить.
      width: frame.w,
    };
  }, [frame, height, insets.bottom]);
  const colors = useSproutColors();
  const { character } = useAppearance();
  const { festiveFriday } = useAppSettings() || {};
  const friday = festiveFriday !== false && isFridayNow();
  const hasGift = !!state && (
    Object.values(state.seeds || {}).reduce((sum, n) => sum + n, 0) > 0 || (state.pendingDrops?.length ?? 0) > 0
  );
  // Экран тасбиха выезжает справа и уезжает вправо — под жест «назад» из iOS.
  // Системный Modal со slide ездит снизу вверх, поэтому окно прозрачное, без
  // собственной анимации, а двигаем содержимое сами.
  const slide = useRef(new Animated.Value(width)).current;
  const [shown, setShown] = useState(false);
  const [azkarRequest, setAzkarRequest] = useState(null);
  const handledAzkar = useRef(null);
  const openGarden = useCallback(() => {
    slide.setValue(width);
    setShown(true);
    setOpen(true);
    Animated.timing(slide, { toValue: 0, duration: reduceMotion ? 120 : 280,
      easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [slide, width, reduceMotion]);
  const closeGarden = useCallback(() => {
    setOpen(false);
    Animated.timing(slide, { toValue: width, duration: reduceMotion ? 120 : 240,
      easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(({ finished }) => { if (finished) setShown(false); });
  }, [slide, width, reduceMotion]);
  useEffect(() => {
    if (!focused || !azkarNotificationKey || handledAzkar.current === azkarNotificationKey) return;
    handledAzkar.current = azkarNotificationKey;
    setAzkarRequest({ key: azkarNotificationKey, period: azkarNotificationPeriod });
    if (!open) openGarden();
    onAzkarOpened();
  }, [focused, azkarNotificationKey, azkarNotificationPeriod, open, openGarden, onAzkarOpened]);
  const openFromPal = useCallback(() => {
    setAzkarRequest(null);
    openGarden();
  }, [openGarden]);
  const label = t('pixelpal_label');
  const hint = t('pixelpal_hint')
    + (hasGift ? t('pixelpal_hint_seeds') : '')
    + (friday ? t('pixelpal_hint_friday') : '');

  return (
    <View ref={layer} onLayout={measure} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {/* Новый вход — новый экземпляр: анимация стартует с нуля. Ждём, пока
          состояние прочитано и слой измерен, чтобы зверёк вышел один раз.
          Окно обрезки кончается на верхней кромке таб-бара: всё ниже скрыто. */}
      {enabled && place ? (
        <View pointerEvents="box-none" style={[styles.clip, { height: place.barTop }]}>
          {/* Смена спутника в настройках — тоже новый вход. */}
          <Pal key={`${entryKey}:${character}`} place={place} colors={colors} character={character}
            hasGift={hasGift} friday={friday}
            active={appActive && focused && !open} squashed={squashed} reduceMotion={reduceMotion}
            pressDelay={pressDelay} pressMs={pressMs} releaseMs={releaseMs}
            label={label} hint={hint} onOpen={openFromPal} />
        </View>
      ) : null}

      <Modal visible={shown} transparent animationType="none" onRequestClose={closeGarden}>
        <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width, height }, insets }}>
          <Animated.View style={{ flex: 1, transform: [{ translateX: slide }] }}>
            <TasbihScreen onClose={closeGarden} azkarRequest={azkarRequest} azkarPeriod={azkarPeriod} />
          </Animated.View>
        </SafeAreaProvider>
      </Modal>
    </View>
  );
});

// Сколько места снизу прокрутки занимает зверёк на кромке: главный экран
// добавляет это к отступу под таб-бар, чтобы последняя строка поднималась выше.
export const ENTRY_CLEARANCE = SPRITE_H + 6;

// Верх таб-бара в координатах окна — кромка, по которой ходит росток.
export function floorY(windowHeight, insetBottom) {
  return windowHeight - insetBottom - TAB_ISLAND.bottomGap - TAB_ISLAND.height;
}

// Рост ростка обычный и придавленный. Край раскрытого расписания ложится на
// высоту PRESSED_HEIGHT над кромкой; последние PAL_HEIGHT − PRESSED_HEIGHT
// пунктов своего хода он сплющивает ростка.
export const PAL_HEIGHT = SPRITE_H;
export const PRESSED_HEIGHT = SPRITE_H * PRESS_SCALE_Y;

const styles = StyleSheet.create({
  clip: { position: 'absolute', left: 0, right: 0, top: 0, overflow: 'hidden' },
  pal: { position: 'absolute', left: 0, width: SPRITE_W, height: SPRITE_H },
  body: { width: SPRITE_W, height: SPRITE_H, transformOrigin: '50% 100%' },
  shadow: {
    position: 'absolute', left: (SPRITE_W - SHADOW.w) / 2, top: SPRITE_H - SHADOW.h + 1,
    width: SHADOW.w, height: SHADOW.h, borderRadius: SHADOW.h / 2, backgroundColor: '#000',
  },
  bubble: {
    position: 'absolute', left: SPRITE_W - 2, top: -22, height: 20, minWidth: 26, paddingHorizontal: 5,
    borderRadius: 10, borderWidth: 1, borderColor: COLORS.friday, backgroundColor: 'rgba(233,207,143,0.16)',
    alignItems: 'center', justifyContent: 'center',
  },
  bubbleText: { fontSize: 13, lineHeight: 16, color: COLORS.friday },
  glow: {
    position: 'absolute', left: SPRITE_W / 2 - GLOW / 2, top: 7.5 * PX - GLOW / 2,
    width: GLOW, height: GLOW, borderRadius: GLOW / 2, backgroundColor: COLORS.ember,
  },
  ember: {
    position: 'absolute', right: -2, top: -EMBER_SIZE, width: EMBER_SIZE, height: EMBER_SIZE,
    borderRadius: EMBER_SIZE / 2, backgroundColor: COLORS.ember,
  },
});
