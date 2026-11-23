import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  addCustomExercise,
  formatMemberSinceDate,
  getCurrentUser,
  getCustomExercises,
  logoutAccount,
  updateCurrentUserProfile,
  updateCurrentUserProgress,
} from '@/services/storage';
import { CustomExercise, MealRecipe, MembershipTier, UserAccount } from '@/types/auth';
import { validateUserName } from '@/utils/security';

// ============================================================================
// CONSTANTES & DATOS PREDEFINIDOS
// ============================================================================

// 1. Exactamente 5 ejercicios estructurados para la rutina de "Hoy"
const INITIAL_TODAY_EXERCISES = [
  {
    id: 'ex-1',
    code: '01 / PECHO · FUERZA',
    title: 'Press de banca plano',
    details: '4 series | 10 reps | 90s descanso',
    targetMuscle: 'Pectoral mayor y tríceps',
    instructions: 'Acuéstate sobre el banco con los pies firmes en el suelo. Baja la barra de forma controlada hacia la parte media del pecho y empuja con fuerza hacia arriba sin bloquear bruscamente los codos.',
    restSeconds: 60,
    image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=350&auto=format&fit=crop',
    completed: false,
  },
  {
    id: 'ex-2',
    code: '02 / ESPALDA · CONTROL',
    title: 'Remo con mancuerna a una mano',
    details: '4 series | 12 reps | 60s descanso',
    targetMuscle: 'Dorsal ancho y romboides',
    instructions: 'Apoya una rodilla y mano en el banco plano. Mantén la espalda recta y tira de la mancuerna hacia tu cadera apretando la escápula. Baja suavemente sintiendo la extensión.',
    restSeconds: 60,
    image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=350&auto=format&fit=crop',
    completed: false,
  },
  {
    id: 'ex-3',
    code: '03 / PIERNAS · POTENCIA',
    title: 'Prensa inclinada a 45°',
    details: '4 series | 12 reps | 75s descanso',
    targetMuscle: 'Cuádriceps, glúteos y femoral',
    instructions: 'Coloca los pies al ancho de los hombros en la plataforma. Destraba los seguros y desciende flexionando las rodillas a 90°. Empuja con los talones sin despegar la espalda baja del respaldo.',
    restSeconds: 75,
    image: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=350&auto=format&fit=crop',
    completed: false,
  },
  {
    id: 'ex-4',
    code: '04 / HOMBROS · ESTABILIDAD',
    title: 'Press militar sentado con mancuernas',
    details: '3 series | 10 reps | 60s descanso',
    targetMuscle: 'Deltoides anterior y lateral',
    instructions: 'Siéntate en un banco con respaldo a 90°. Eleva las mancuernas a la altura de los hombros con las palmas al frente y empuja verticalmente hasta casi extender los brazos.',
    restSeconds: 60,
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=350&auto=format&fit=crop',
    completed: false,
  },
  {
    id: 'ex-5',
    code: '05 / BRAZOS · DEFINICIÓN',
    title: 'Curl de bíceps alterno con supinación',
    details: '3 series | 12 reps | 45s descanso',
    targetMuscle: 'Bíceps braquial',
    instructions: 'De pie con una mancuerna en cada mano. Sube una mancuerna girando la muñeca hacia afuera en la parte superior para maximizar la contracción del bíceps.',
    restSeconds: 45,
    image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=350&auto=format&fit=crop',
    completed: false,
  },
];

// Tipo derivado del ejercicio de hoy para eliminar 'any'
type TodayExerciseItem = typeof INITIAL_TODAY_EXERCISES[0];

// 2. Recetas con comida real detallada y sus macros
const MEAL_RECIPES: Record<'desayuno' | 'almuerzo' | 'cena', MealRecipe> = {
  desayuno: {
    id: 'desayuno',
    title: 'Desayuno Nutritivo',
    subtitle: 'Bowl de avena integral con frutas frescas',
    time: '08:30',
    calories: 480,
    protein: 24,
    carbs: 68,
    fat: 12,
    image: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?q=80&w=350&auto=format&fit=crop',
    ingredients: [
      '80 g de avena en hojuelas integrales',
      '1 vaso (200 ml) de leche de almendras o deslactosada',
      '1 plátano maduro en rodajas',
      '4 fresas frescas y puñado de arándanos',
      '1 cucharada de semillas de chía o lino',
      '1 cucharada de crema de cacahuate natural',
    ],
    steps: [
      'Cocina la avena con la leche a fuego medio durante 4 minutos hasta espesar.',
      'Sirve en un tazón hondo y decora con el plátano, las fresas y los arándanos.',
      'Agrega la cucharada de crema de cacahuate y espolvorea las semillas de chía.',
    ],
  },
  almuerzo: {
    id: 'almuerzo',
    title: 'Almuerzo Completo',
    subtitle: 'Pechuga a la plancha con quinoa y vegetales',
    time: '14:00',
    calories: 690,
    protein: 48,
    carbs: 72,
    fat: 18,
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=350&auto=format&fit=crop',
    ingredients: [
      '180 g de pechuga de pollo marinada con hierbas',
      '1 taza de quinoa cocida al vapor',
      '1/2 aguacate hass en rebanadas',
      '1 taza de brócoli y zanahoria al vapor',
      '1 cucharadita de aceite de oliva extra virgen',
    ],
    steps: [
      'Cocina la pechuga a la plancha con unas gotas de aceite de oliva durante 4 minutos por lado.',
      'Calienta la quinoa cocida y sirve como cama en el plato.',
      'Acompaña con los vegetales al vapor y las rebanadas de aguacate fresco.',
    ],
  },
  cena: {
    id: 'cena',
    title: 'Cena Ligera y Reparadora',
    subtitle: 'Filete de salmón fresco con espárragos grillados',
    time: '20:30',
    calories: 485,
    protein: 38,
    carbs: 22,
    fat: 24,
    image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=350&auto=format&fit=crop',
    ingredients: [
      '160 g de filete de salmón fresco',
      '8 espárragos verdes frescos',
      '1 taza de hojas verdes (espinaca y arúgula)',
      'Jugo de 1/2 limón y sal rosada al gusto',
      '1 cucharadita de semillas de ajonjolí',
    ],
    steps: [
      'Sazona el salmón con limón y sal rosada. Cocina a la plancha 3 minutos por lado.',
      'Saltea los espárragos con un toque de aceite de oliva hasta que estén tiernos.',
      'Sirve sobre una cama de hojas verdes y espolvorea ajonjolí por encima.',
    ],
  },
};

// 3. Plan semanal de 5 días claramente estructurado
const WEEKLY_5_DAYS_PLAN = [
  { day: 'Lunes', focus: 'Pecho & Tríceps', icon: 'arm-flex' as const, detail: 'Press de banca | Fondos | 45 min' },
  { day: 'Martes', focus: 'Espalda & Bíceps', icon: 'weight-lifter' as const, detail: 'Remo | Dominadas | 50 min' },
  { day: 'Miércoles', focus: 'Piernas & Glúteos', icon: 'run-fast' as const, detail: 'Prensa | Sentadilla | 55 min' },
  { day: 'Jueves', focus: 'Hombros & Core', icon: 'shield-account' as const, detail: 'Press militar | Planchas | 40 min' },
  { day: 'Viernes', focus: 'Full Body & Funcional', icon: 'fire' as const, detail: 'Circuito metabólico | 45 min' },
];

// 3. Actividades de Cardio para Monitoreo de Ritmo Cardíaco (Exactamente 5)
const CARDIO_ACTIVITIES = [
  { id: 'Caminadora', label: 'Caminadora', icon: 'run' as const },
  { id: 'Bicicleta', label: 'Bicicleta', icon: 'bike' as const },
  { id: 'Remo', label: 'Remo', icon: 'rowing' as const },
  { id: 'Elíptica', label: 'Elíptica', icon: 'walk' as const },
  { id: 'Escalera', label: 'Escalera', icon: 'stairs' as const },
] as const;

type CardioActivity = (typeof CARDIO_ACTIVITIES)[number]['id'];

/**
 * Función para generar la fecha de hoy en formato dinámico y limpio en español.
 * Ej: "VIERNES, 20 DE NOVIEMBRE"
 */
function getFormattedTodayHeader(): string {
  const days = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];
  const months = [
    'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
    'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'
  ];
  const now = new Date();
  return `${days[now.getDay()]}, ${now.getDate()} DE ${months[now.getMonth()]}`;
}

export default function FitLifeApp() {
  // Estado de usuario y sesión
  const [currentAccount, setCurrentAccount] = useState<UserAccount | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [activeNav, setActiveNav] = useState<'Inicio' | 'Rutinas' | 'Dieta' | 'Perfil'>('Inicio');

  // Datos personales del perfil (inician limpios sin cuentas falsas)
  const [userName, setUserName] = useState('');
  const [userAge, setUserAge] = useState('28');
  const [userWeight, setUserWeight] = useState('75');
  const [userHeight, setUserHeight] = useState('178');
  const [targetDays, setTargetDays] = useState('5');
  const [targetWeeks, setTargetWeeks] = useState('4');
  const [membershipTier, setMembershipTier] = useState<MembershipTier>('Básico');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [memberSince, setMemberSince] = useState('noviembre de 2026');

  // Progreso físico
  const [progressDays, setProgressDays] = useState(3);
  const [progressMins, setProgressMins] = useState(45);
  const [waterMilliliters, setWaterMilliliters] = useState(1500); // 1.5 L en ml limpios
  const [lastWorkoutDate, setLastWorkoutDate] = useState<string | null>(null);

  // Simulación de aforo en tiempo real (oscila entre 45% y 75%)
  const [occupancyPercent, setOccupancyPercent] = useState(58);
  const TOTAL_GYM_CAPACITY = 80;

  // Rutinas y ejercicios
  const [activeRoutineTab, setActiveRoutineTab] = useState<'Hoy' | 'Semana' | 'Biblioteca'>('Hoy');
  const [todayExercises, setTodayExercises] = useState(INITIAL_TODAY_EXERCISES);
  const [customExercisesList, setCustomExercisesList] = useState<CustomExercise[]>([]);

  // Comidas completadas
  const [completedMeals, setCompletedMeals] = useState<{
    desayuno: boolean;
    almuerzo: boolean;
    cena: boolean;
  }>({
    desayuno: true,
    almuerzo: false,
    cena: false,
  });

  // Modales
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrImageError, setQrImageError] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [showWarmupModal, setShowWarmupModal] = useState(false);
  const [showMealModal, setShowMealModal] = useState<MealRecipe | null>(null);
  const [showAddLibraryModal, setShowAddLibraryModal] = useState(false);
  const [activeExerciseModal, setActiveExerciseModal] = useState<TodayExerciseItem | null>(null);
  const [exerciseTimer, setExerciseTimer] = useState(60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Estados para Monitor de Ritmo Cardíaco & Cardio
  const [showCardioModal, setShowCardioModal] = useState(false);
  const [selectedCardioActivity, setSelectedCardioActivity] = useState<CardioActivity>('Caminadora');
  const [cardioBpm, setCardioBpm] = useState(128);
  const [cardioBpmInput, setCardioBpmInput] = useState('128');
  const [isCardioMonitoring, setIsCardioMonitoring] = useState(false);
  const [cardioRecord, setCardioRecord] = useState<{ activity: CardioActivity; bpm: number } | null>(null);

  // Formulario nuevo ejercicio personalizado
  const [newExTitle, setNewExTitle] = useState('');
  const [newExFocus, setNewExFocus] = useState('Fuerza');
  const [newExMinutes, setNewExMinutes] = useState('30');
  const [newExDescription, setNewExDescription] = useState('');
  const [newExImageUri, setNewExImageUri] = useState<string | null>(null);

  // Modal de confirmación genérica con tipado limpio en iconos
  const [alertModal, setAlertModal] = useState<{
    visible: boolean;
    title: string;
    message: string;
    icon: keyof typeof MaterialCommunityIcons.glyphMap;
    iconColor: string;
    onConfirm: (() => void) | null;
    confirmText: string;
    showCancel: boolean;
  }>({
    visible: false,
    title: '',
    message: '',
    icon: 'information',
    iconColor: '#2EF07E',
    onConfirm: null,
    confirmText: 'Aceptar',
    showCancel: false,
  });

  // --------------------------------------------------------------------------
  // CARGA INICIAL DESDE ASYNCSTORAGE
  // --------------------------------------------------------------------------
  useEffect(() => {
    loadUserData();
  }, []);

  // Simulación de aforo en tiempo real: varía orgánicamente cada 6 segundos
  useEffect(() => {
    const aforoInterval = setInterval(() => {
      setOccupancyPercent((prev) => {
        const delta = Math.floor(Math.random() * 8) - 3;
        const next = prev + delta;
        if (next < 45) return 47;
        if (next > 75) return 73;
        return next;
      });
    }, 6000);

    return () => clearInterval(aforoInterval);
  }, []);

  // Temporizador para el ejercicio activo
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isTimerRunning && exerciseTimer > 0) {
      interval = setInterval(() => {
        setExerciseTimer((prev) => prev - 1);
      }, 1000);
    } else if (exerciseTimer === 0) {
      setIsTimerRunning(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, exerciseTimer]);

  const loadUserData = async () => {
    try {
      const user = await getCurrentUser();
      // 1. CARGA INICIAL: Si no hay usuario, detener ejecución de inmediato
      if (!user) {
        setIsInitializing(false);
        router.replace('/auth');
        return;
      }

      setCurrentAccount(user);
      if (user.profile.name) setUserName(user.profile.name);
      if (user.profile.age) setUserAge(user.profile.age);
      if (user.profile.weight) setUserWeight(user.profile.weight);
      if (user.profile.height) setUserHeight(user.profile.height);
      if (user.profile.targetDays) setTargetDays(user.profile.targetDays);
      if (user.profile.targetWeeks) setTargetWeeks(user.profile.targetWeeks);
      if (user.profile.membershipTier) setMembershipTier(user.profile.membershipTier);
      if (user.profile.avatarUri) setProfileImage(user.profile.avatarUri);
      if (user.profile.memberSince) {
        setMemberSince(user.profile.memberSince);
      } else if (user.createdAt) {
        setMemberSince(formatMemberSinceDate(user.createdAt));
      }

      if (user.progress) {
        setProgressDays(user.progress.daysCompleted ?? 3);
        setProgressMins(user.progress.minutesTrained ?? 45);
        setWaterMilliliters(user.progress.waterMilliliters ?? 1500);
        
        // 3. REINICIO DIARIO DE EJERCICIOS:
        // Si la última fecha no coincide con hoy, iniciamos con completed: false
        const todayStr = getTodayDateString();
        const savedDate = user.progress.lastCompletedWorkoutDate ?? null;
        setLastWorkoutDate(savedDate);

        if (savedDate === todayStr) {
          // El usuario ya completó su entrenamiento de hoy
          setTodayExercises((prev) => prev.map((e) => ({ ...e, completed: true })));
        } else {
          // Es un nuevo día o aún no entrena hoy: ejercicios desmarcados
          setTodayExercises((prev) => prev.map((e) => ({ ...e, completed: false })));
        }

        if (user.progress.completedMeals) {
          setCompletedMeals(user.progress.completedMeals);
        }
      }

      // Cargar ejercicios personalizados persistidos del usuario
      const savedCustom = await getCustomExercises(user.id);
      setCustomExercisesList(savedCustom);
    } catch {
      // Manejo silencioso y seguro sin exponer datos en consola
    } finally {
      setIsInitializing(false);
    }
  };

  const showAlert = (
    title: string,
    message: string,
    icon: keyof typeof MaterialCommunityIcons.glyphMap = 'information',
    iconColor: string = '#2EF07E',
    onConfirm: (() => void) | null = null,
    confirmText: string = 'Aceptar',
    showCancel: boolean = false
  ) => {
    setAlertModal({
      visible: true,
      title,
      message,
      icon,
      iconColor,
      onConfirm,
      confirmText,
      showCancel,
    });
  };

  // 1. Selector de Planes de Membresía con Aviso Claro para Recepción / Asesor
  const handleSelectMembershipTier = async (tier: MembershipTier) => {
    // Si toca el plan que ya tiene activo: aviso amigable
    if (membershipTier === tier) {
      showAlert(
        'Plan Activo',
        `Actualmente ya cuentas con el paquete ${tier}.`,
        'check-decagram',
        '#2EF07E'
      );
      return;
    }

    // Si toca un paquete distinto: actualizar estado y avisar pasos a seguir
    setMembershipTier(tier);
    if (currentAccount) {
      await updateCurrentUserProfile(currentAccount.id, {
        membershipTier: tier,
      });
    }

    showAlert(
      'Cambio de Membresía',
      `Has seleccionado el paquete ${tier}.\n\nPor favor pasa con tu entrenador o asesor para actualizar tu membresía y luego pasa a caja a realizar tu pago.`,
      'account-cash-outline',
      '#2EF07E'
    );
  };

  // 2. Simulación de Monitoreo de Ritmo Cardíaco en Vivo
  // Varia suavemente de -2 a +2 BPM cada 1.5 segundos dentro de un rango seguro (45-220)
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isCardioMonitoring) {
      interval = setInterval(() => {
        setCardioBpm((prev) => {
          const delta = Math.floor(Math.random() * 5) - 2;
          const next = Math.min(220, Math.max(45, prev + delta));
          setCardioBpmInput(String(next));
          return next;
        });
      }, 1500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isCardioMonitoring]);

  // Controles de ajuste de BPM
  const adjustCardioBpm = (delta: number) => {
    setCardioBpm((prev) => {
      const next = Math.min(220, Math.max(45, prev + delta));
      setCardioBpmInput(String(next));
      return next;
    });
  };

  const handleCardioBpmInputChange = (text: string) => {
    const clean = text.replace(/[^0-9]/g, '');
    setCardioBpmInput(clean);
    const num = parseInt(clean, 10);
    if (!isNaN(num) && num >= 45 && num <= 220) {
      setCardioBpm(num);
    }
  };

  const handleCardioBpmBlur = () => {
    const num = parseInt(cardioBpmInput, 10);
    if (isNaN(num) || num < 45) {
      setCardioBpm(45);
      setCardioBpmInput('45');
    } else if (num > 220) {
      setCardioBpm(220);
      setCardioBpmInput('220');
    } else {
      setCardioBpm(num);
    }
  };

  const handleToggleCardioMonitoring = () => {
    setIsCardioMonitoring((prev) => !prev);
  };

  const handleSaveCardioSession = () => {
    setIsCardioMonitoring(false);
    setCardioRecord({
      activity: selectedCardioActivity,
      bpm: cardioBpm,
    });
    setShowCardioModal(false);
    showAlert(
      'Cardio Guardado',
      `Sesión de ${selectedCardioActivity} registrada a ${cardioBpm} BPM.`,
      'heart-pulse',
      '#2EF07E'
    );
  };

  // Clasificación de zona cardiovascular por colores
  const getHeartZoneInfo = (bpm: number) => {
    if (bpm < 100) {
      return { title: 'Reposo / Calentamiento', color: '#94A3B8' };
    }
    if (bpm < 140) {
      return { title: 'Aeróbico / Quema Grasa', color: '#2EF07E' };
    }
    if (bpm < 170) {
      return { title: 'Cardio Intenso', color: '#F59E0B' };
    }
    return { title: 'Pico / Esfuerzo Máximo', color: '#EF4444' };
  };

  // Selector de imagen de avatar
  const pickAvatarImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const uri = result.assets[0].uri;
      setProfileImage(uri);
      if (currentAccount) {
        await updateCurrentUserProfile(currentAccount.id, { avatarUri: uri });
      }
    }
  };

  // Selector de imagen para ejercicio personalizado
  const pickExerciseImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setNewExImageUri(result.assets[0].uri);
    }
  };

  // --------------------------------------------------------------------------
  // LÓGICA DE AGUA: Incrementos limpios de 250ml sin decimales extraños
  // --------------------------------------------------------------------------
  const handleAddWater = async () => {
    const newMl = waterMilliliters + 250;
    setWaterMilliliters(newMl);
    if (currentAccount) {
      await updateCurrentUserProgress(currentAccount.id, { waterMilliliters: newMl });
    }
    const litersStr = (newMl / 1000).toFixed(2).replace(/\.00$/, '.0');
    showAlert('Hidratación Registrada', `+250 ml agregados. Total acumulado: ${litersStr} L.`, 'water', '#2EF07E');
  };

  const formatLiters = (ml: number) => {
    const l = ml / 1000;
    return l % 1 === 0 ? `${l}.0 L` : `${l.toFixed(2).replace(/0$/, '')} L`;
  };

  // --------------------------------------------------------------------------
  // LÓGICA DE NUTRICIÓN: Cálculo dinámico según comidas marcadas
  // --------------------------------------------------------------------------
  const activeCalories =
    (completedMeals.desayuno ? MEAL_RECIPES.desayuno.calories : 0) +
    (completedMeals.almuerzo ? MEAL_RECIPES.almuerzo.calories : 0) +
    (completedMeals.cena ? MEAL_RECIPES.cena.calories : 0);

  const activeProtein =
    (completedMeals.desayuno ? MEAL_RECIPES.desayuno.protein : 0) +
    (completedMeals.almuerzo ? MEAL_RECIPES.almuerzo.protein : 0) +
    (completedMeals.cena ? MEAL_RECIPES.cena.protein : 0);

  const activeCarbs =
    (completedMeals.desayuno ? MEAL_RECIPES.desayuno.carbs : 0) +
    (completedMeals.almuerzo ? MEAL_RECIPES.almuerzo.carbs : 0) +
    (completedMeals.cena ? MEAL_RECIPES.cena.carbs : 0);

  const targetKcal = 2200;
  const targetProteinGrams = 140;
  const targetCarbsGrams = 230;
  const targetFatGrams = 60;

  const toggleMealCompleted = async (mealKey: 'desayuno' | 'almuerzo' | 'cena') => {
    const updated = { ...completedMeals, [mealKey]: !completedMeals[mealKey] };
    setCompletedMeals(updated);
    if (currentAccount) {
      await updateCurrentUserProgress(currentAccount.id, { completedMeals: updated });
    }
  };

  // --------------------------------------------------------------------------
  // LÓGICA DE RUTINAS: Finalización única por día (evita bug de suma infinita)
  // --------------------------------------------------------------------------
  const getTodayDateString = () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  };

  const isTodayWorkoutAlreadyDone = lastWorkoutDate === getTodayDateString();

  const handleFinishTodayRoutine = async () => {
    const todayStr = getTodayDateString();

    if (lastWorkoutDate === todayStr) {
      showAlert(
        'Entrenamiento ya completado',
        '¡Ya registraste tu entrenamiento de hoy! Recuerda descansar para permitir que tus músculos se recuperen.',
        'check-circle',
        '#2EF07E'
      );
      return;
    }

    const newDays = progressDays + 1;
    const newMins = progressMins + 45;
    setProgressDays(newDays);
    setProgressMins(newMins);
    setLastWorkoutDate(todayStr);

    setTodayExercises((prev) => prev.map((e) => ({ ...e, completed: true })));

    if (currentAccount) {
      await updateCurrentUserProgress(currentAccount.id, {
        daysCompleted: newDays,
        minutesTrained: newMins,
        lastCompletedWorkoutDate: todayStr,
      });
    }

    showAlert(
      '¡Entrenamiento completado!',
      `Has sumado tu sesión del día (${newDays} de ${targetDays} sesiones esta semana). Tu progreso semanal fue actualizado y guardado correctamente.`,
      'trophy',
      '#2EF07E'
    );
  };

  // Guardar ejercicio personalizado con validación numérica y recorte
  const handleSaveCustomExercise = async () => {
    const cleanTitle = newExTitle.trim().slice(0, 40);
    const cleanFocus = newExFocus.trim().slice(0, 30);
    const cleanDescription = newExDescription.trim().slice(0, 200);

    if (!cleanTitle) {
      showAlert('Campo requerido', 'Ingresa el nombre del ejercicio.', 'alert-circle', '#ef4444');
      return;
    }

    const mins = parseFloat(newExMinutes.trim());
    if (isNaN(mins) || mins < 5 || mins > 240) {
      showAlert('Tiempo no válido', 'La duración debe ser entre 5 y 240 minutos.', 'alert-circle', '#ef4444');
      return;
    }

    const userW = parseFloat(userWeight.trim()) || 75;
    const estKcal = Math.round(mins * (userW * 0.1));

    const newEx: CustomExercise = {
      id: `cust_${Date.now()}`,
      title: cleanTitle,
      focus: cleanFocus || 'Fuerza',
      minutes: String(mins),
      caloriesBurned: estKcal,
      description: cleanDescription || 'Realiza el ejercicio controlando la respiración y manteniendo la postura adecuada.',
      imageUri:
        newExImageUri ||
        'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=350&auto=format&fit=crop',
      createdAt: new Date().toISOString(),
    };

    if (currentAccount) {
      const updatedList = await addCustomExercise(currentAccount.id, newEx);
      setCustomExercisesList(updatedList);
    } else {
      setCustomExercisesList((prev) => [newEx, ...prev]);
    }

    setNewExTitle('');
    setNewExDescription('');
    setNewExImageUri(null);
    setShowAddLibraryModal(false);
    showAlert('Ejercicio Guardado', `"${newEx.title}" fue agregado permanentemente a tu biblioteca.`, 'check-circle', '#2EF07E');
  };

  // Guardar perfil con validación de nombre y de rangos lógicos
  const handleSaveProfile = async () => {
    const cleanName = userName.trim().slice(0, 35);
    const nameCheck = validateUserName(cleanName);
    if (!nameCheck.isValid) {
      showAlert('Nombre no válido', nameCheck.error || 'Ingresa un nombre respetuoso.', 'alert-circle', '#ef4444');
      return;
    }

    const ageNum = parseInt(userAge.trim(), 10);
    if (isNaN(ageNum) || ageNum < 14 || ageNum > 100) {
      showAlert('Edad fuera de rango', 'Ingresa una edad válida entre 14 y 100 años.', 'alert-circle', '#ef4444');
      return;
    }

    const weightNum = parseFloat(userWeight.trim());
    if (isNaN(weightNum) || weightNum < 30 || weightNum > 300) {
      showAlert('Peso fuera de rango', 'Ingresa un peso válido entre 30 y 300 kg.', 'alert-circle', '#ef4444');
      return;
    }

    const heightNum = parseFloat(userHeight.trim());
    if (isNaN(heightNum) || heightNum < 100 || heightNum > 250) {
      showAlert('Altura fuera de rango', 'Ingresa una estatura válida entre 100 y 250 cm.', 'alert-circle', '#ef4444');
      return;
    }

    if (currentAccount) {
      await updateCurrentUserProfile(currentAccount.id, {
        name: cleanName,
        age: String(ageNum),
        weight: String(weightNum),
        height: String(heightNum),
        targetDays: targetDays.trim(),
        targetWeeks: targetWeeks.trim(),
        membershipTier: membershipTier,
        memberSince: memberSince,
      });
    }

    showAlert('Perfil Actualizado', 'Tus datos y plan de membresía se han guardado correctamente.', 'check-circle', '#2EF07E');
  };

  const handleLogout = () => {
    showAlert(
      'Cerrar Sesión',
      '¿Deseas salir de tu cuenta en este dispositivo?',
      'logout',
      '#ef4444',
      async () => {
        await logoutAccount();
        router.replace('/auth');
      },
      'Cerrar Sesión',
      true
    );
  };

  if (isInitializing) {
    return (
      <View style={[styles.mainContainer, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#2EF07E" />
      </View>
    );
  }

  // 5. CÓDIGO QR FUNCIONAL: Credencial descriptiva clara con codificación segura
  const qrCredentialText = `FitLife Acceso | Socio: ${userName.trim() || 'Socio'} | ID: ${currentAccount?.id || 'FIT-9021'} | Plan: ${membershipTier}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(qrCredentialText)}&color=0B111E&bgcolor=FFFFFF`;
  // --------------------------------------------------------------------------
  // VISTA 1: HOME (Inicio)
  // --------------------------------------------------------------------------
  const renderInicio = () => {
    const currentPeopleCount = Math.round((occupancyPercent / 100) * TOTAL_GYM_CAPACITY);
    const greetingName = userName.trim().split(' ')[0] || 'Atleta';

    let aforoStatusText = 'Aforo moderado';
    let aforoColor = '#2EF07E';

    if (occupancyPercent >= 70) {
      aforoStatusText = 'Aforo alto';
      aforoColor = '#F59E0B';
    } else if (occupancyPercent < 50) {
      aforoStatusText = 'Poco concurrido';
      aforoColor = '#2EF07E';
    }

    return (
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* 4. ENCABEZADO DE FECHA DINÁMICO EN ESPAÑOL */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrowText}>{getFormattedTodayHeader()}</Text>
            <Text style={styles.headerTitleLarge}>Vamos, {greetingName}</Text>
          </View>
          <TouchableOpacity style={styles.headerIconBtn} onPress={() => setShowNotificationsModal(true)}>
            <Ionicons name="notifications-outline" size={20} color="#94A3B8" />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>

        {/* Tarjeta Destacada de Entrenamiento (Hero Workout Card - Estilo Prototipo David) */}
        <TouchableOpacity
          style={styles.heroWorkoutCard}
          activeOpacity={0.9}
          onPress={() => setActiveNav('Rutinas')}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=800&auto=format&fit=crop' }}
            style={styles.heroWorkoutBgImage}
          />
          <View style={styles.heroWorkoutOverlay} />
          <View style={styles.heroWorkoutContent}>
            <View style={styles.heroBadgeRow}>
              <View style={styles.heroCategoryPill}>
                <Text style={styles.heroCategoryPillText}>ENTRENAMIENTO DE HOY</Text>
              </View>
              <View style={styles.heroTimeBadge}>
                <Ionicons name="time-outline" size={13} color="#2EF07E" style={{ marginRight: 4 }} />
                <Text style={styles.heroTimeBadgeText}>45 MIN</Text>
              </View>
            </View>

            <View style={{ marginVertical: 8 }}>
              <Text style={styles.heroWorkoutTitle}>Pecho & Tríceps · Fuerza</Text>
              <Text style={styles.heroWorkoutMeta}>5 EJERCICIOS  |  4 SERIES  |  90s DESCANSO</Text>
            </View>

            <View style={styles.heroWorkoutBtnRow}>
              <View style={styles.heroActionBtn}>
                <Text style={styles.heroActionBtnText}>Ver Rutina Completa</Text>
                <Feather name="arrow-right" size={15} color="#0B111E" style={{ marginLeft: 6 }} />
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {/* Tarjeta: Espacio para ti / Aforo en vivo dinámico */}
        <View style={styles.darkCard}>
          <View style={styles.cardTwoColumns}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.cardCategoryText}>TU GIMNASIO, AHORA</Text>
              <Text style={styles.cardMainHeading}>Espacio para ti</Text>
              <Text style={styles.cardSubtitle}>Entrena a tu ritmo con plan {membershipTier}.</Text>

              <View
                style={[
                  styles.capacityPill,
                  { backgroundColor: aforoColor === '#2EF07E' ? 'rgba(46, 240, 126, 0.1)' : 'rgba(245, 158, 11, 0.12)' },
                ]}>
                <View style={[styles.pillGreenDot, { backgroundColor: aforoColor }]} />
                <Text style={[styles.pillGreenText, { color: aforoColor }]}>{aforoStatusText}</Text>
              </View>

              <Text style={styles.liveCountText}>
                {currentPeopleCount} de {TOTAL_GYM_CAPACITY} personas <Text style={[styles.mutedDot, { color: aforoColor }]}>·</Text> En vivo
              </Text>
            </View>

            {/* Anillo de Ocupación circular dinámico */}
            <View style={[styles.circleProgressRing, { borderColor: aforoColor }]}>
              <Text style={styles.circlePercentNumber}>{occupancyPercent}%</Text>
              <Text style={styles.circlePercentLabel}>ocupación</Text>
            </View>
          </View>
        </View>

        {/* Botón Verde Neón: Mostrar QR Real */}
        <TouchableOpacity style={styles.neonQrButton} onPress={() => setShowQrModal(true)}>
          <View style={styles.neonQrContent}>
            <MaterialCommunityIcons name="qrcode-scan" size={22} color="#0B111E" style={{ marginRight: 10 }} />
            <Text style={styles.neonQrText}>Mostrar QR de Acceso</Text>
          </View>
          <Feather name="chevron-right" size={22} color="#0B111E" />
        </TouchableOpacity>

        {/* Fila de 2 Tarjetas: Calentar & Agua con incrementos limpios */}
        <View style={styles.twoCardsRow}>
          <TouchableOpacity style={styles.squareCard} onPress={() => setShowWarmupModal(true)}>
            <View style={styles.squareCardHeader}>
              <View style={styles.subtleIconBox}>
                <MaterialCommunityIcons name="lightning-bolt-outline" size={20} color="#2EF07E" />
              </View>
              <Feather name="arrow-up-right" size={18} color="#64748B" />
            </View>
            <Text style={styles.squareCardTitle}>Calentar</Text>
            <Text style={styles.squareCardSub}>5 min · Movilidad activa</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.squareCard} onPress={handleAddWater}>
            <View style={styles.squareCardHeader}>
              <View style={styles.subtleIconBox}>
                <Ionicons name="water-outline" size={20} color="#2EF07E" />
              </View>
              <View style={styles.circlePlusBtn}>
                <Feather name="plus" size={16} color="#0B111E" />
              </View>
            </View>
            <Text style={styles.squareCardTitle}>Agua</Text>
            <Text style={styles.squareCardSub}>{formatLiters(waterMilliliters)} / 2.5 L</Text>
          </TouchableOpacity>
        </View>

        {/* 2. Tarjeta Interactiva: Monitor de Ritmo Cardíaco & Cardio en Inicio */}
        <TouchableOpacity
          style={styles.cardioHomeCard}
          activeOpacity={0.85}
          onPress={() => setShowCardioModal(true)}>
          <View style={styles.cardioHomeCardHeader}>
            <View style={styles.subtleIconBoxPulse}>
              <MaterialCommunityIcons name="heart-pulse" size={24} color="#2EF07E" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.cardCategoryText}>MONITOR CARDIOVASCULAR</Text>
              <Text style={styles.cardMainHeading}>Ritmo Cardíaco & Cardio</Text>
            </View>
            <View style={styles.cardioPillBadge}>
              <View
                style={[
                  styles.pillGreenDot,
                  { backgroundColor: isCardioMonitoring ? '#2EF07E' : '#64748B' },
                ]}
              />
              <Text style={[styles.cardioPillText, !isCardioMonitoring && { color: '#94A3B8' }]}>
                {isCardioMonitoring ? 'En vivo' : 'Abrir'}
              </Text>
            </View>
          </View>

          <View style={styles.cardioSummaryRow}>
            <View style={styles.cardioSummaryItem}>
              <Text style={styles.cardioSummaryLabel}>Actividad</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <MaterialCommunityIcons
                  name={
                    (cardioRecord ? cardioRecord.activity : selectedCardioActivity) === 'Bicicleta'
                      ? 'bike'
                      : (cardioRecord ? cardioRecord.activity : selectedCardioActivity) === 'Remo'
                      ? 'rowing'
                      : (cardioRecord ? cardioRecord.activity : selectedCardioActivity) === 'Escalera'
                      ? 'stairs'
                      : (cardioRecord ? cardioRecord.activity : selectedCardioActivity) === 'Elíptica'
                      ? 'walk'
                      : 'run'
                  }
                  size={16}
                  color="#2EF07E"
                  style={{ marginRight: 6 }}
                />
                <Text style={styles.cardioSummaryValue}>
                  {cardioRecord ? cardioRecord.activity : selectedCardioActivity}
                </Text>
              </View>
            </View>

            <View style={styles.cardioSummaryDivider} />

            <View style={styles.cardioSummaryItem}>
              <Text style={styles.cardioSummaryLabel}>Pulsaciones</Text>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 4 }}>
                <Text style={styles.cardioBpmBig}>
                  {cardioRecord ? cardioRecord.bpm : cardioBpm}
                </Text>
                <Text style={styles.cardioBpmUnit}> BPM</Text>
              </View>
            </View>

            <View style={styles.cardioArrowCircle}>
              <Feather name="chevron-right" size={18} color="#2EF07E" />
            </View>
          </View>
        </TouchableOpacity>

        {/* Tarjeta Sigue Sumando */}
        <View style={styles.darkCardMotivation}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.cardCategoryText}>SIGUE SUMANDO</Text>
              <Text style={styles.motivationHeading}>Tu mejor versión,{'\n'}un día a la vez.</Text>
              <Text style={styles.motivationSub}>
                Llevas {progressDays} de {targetDays} sesiones esta semana ({Math.min(100, Math.round((progressDays / (parseInt(targetDays, 10) || 5)) * 100))}%)
              </Text>
              {isTodayWorkoutAlreadyDone && (
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                  <Ionicons name="checkmark-circle" size={14} color="#2EF07E" style={{ marginRight: 4 }} />
                  <Text style={{ color: '#2EF07E', fontSize: 11, fontWeight: '700' }}>Sesión de hoy finalizada</Text>
                </View>
              )}
            </View>
            <View style={styles.lightningCircle}>
              <MaterialCommunityIcons name="lightning-bolt" size={24} color="#2EF07E" />
            </View>
          </View>

          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.min(100, Math.round((progressDays / (parseInt(targetDays, 10) || 5)) * 100))}%` },
              ]}
            />
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    );
  };

  // --------------------------------------------------------------------------
  // VISTA 2: RUTINAS (Exactamente 5 ejercicios + Plan Semanal + Modal Empezar)
  // --------------------------------------------------------------------------
  const renderRutinas = () => {
    return (
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrowText}>TU ENTRENAMIENTO</Text>
            <Text style={styles.headerTitleLarge}>Tus rutinas</Text>
          </View>
          <View style={styles.weekBadge}>
            <Text style={styles.weekBadgeText}>SEMANA 0{targetWeeks}</Text>
          </View>
        </View>

        {/* Selector de Tabs Cápsula */}
        <View style={styles.capsuleTabsContainer}>
          {(['Hoy', 'Semana', 'Biblioteca'] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.capsuleTab, activeRoutineTab === tab && styles.capsuleTabActive]}
              onPress={() => setActiveRoutineTab(tab)}>
              <Text style={[styles.capsuleTabText, activeRoutineTab === tab && styles.capsuleTabTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* SUB-TAB 1: HOY */}
        {activeRoutineTab === 'Hoy' && (
          <>
            {/* Banner Destacado Monocromático con Overlay (Estilo Prototipo David) */}
            <View style={styles.sessionHeroCard}>
              <Image
                source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop' }}
                style={styles.sessionHeroBgImage}
              />
              <View style={styles.sessionHeroOverlay} />
              <View style={styles.sessionHeroContent}>
                <View style={styles.heroCategoryPill}>
                  <Text style={styles.heroCategoryPillText}>RUTINA DEL DÍA</Text>
                </View>
                <Text style={styles.sessionHeroTitle}>Fuerza · Tren Superior</Text>
                <Text style={styles.sessionHeroMeta}>
                  45 MIN  |  5 EJERCICIOS  |  NIVEL PRO
                </Text>
              </View>
            </View>

            <View style={styles.listSectionHeader}>
              <Text style={styles.sectionTitleDark}>Tu sesión de hoy</Text>
              <Text style={styles.sectionCountText}>
                {todayExercises.filter((e) => e.completed).length} de {todayExercises.length} completados
              </Text>
            </View>

            {todayExercises.map((exercise) => (
              <View key={exercise.id} style={styles.exerciseCardItem}>
                <Image source={{ uri: exercise.image }} style={styles.exerciseImageThumb} />
                <View style={styles.exerciseInfoContainer}>
                  <Text style={styles.exerciseCategoryCode}>{exercise.code}</Text>
                  <Text style={styles.exerciseMainName}>{exercise.title}</Text>
                  <Text style={styles.exerciseSeriesReps}>{exercise.details}</Text>

                  <View style={styles.exerciseActionRow}>
                    <TouchableOpacity
                      style={[
                        styles.exerciseStartBtn,
                        exercise.completed && { backgroundColor: '#132A20', borderWidth: 1, borderColor: '#2EF07E' },
                      ]}
                      onPress={() => {
                        setActiveExerciseModal(exercise);
                        setExerciseTimer(exercise.restSeconds || 60);
                        setIsTimerRunning(false);
                      }}>
                      <Ionicons
                        name={exercise.completed ? 'checkmark-circle' : 'play'}
                        size={14}
                        color={exercise.completed ? '#2EF07E' : '#0B111E'}
                        style={{ marginRight: 4 }}
                      />
                      <Text
                        style={[
                          styles.exerciseStartBtnText,
                          exercise.completed && { color: '#2EF07E' },
                        ]}>
                        {exercise.completed ? 'Hecho (Ver)' : 'Empezar'}
                      </Text>
                    </TouchableOpacity>
                    <Text style={styles.exerciseRestTime}>
                      {exercise.details.includes('|') ? exercise.details.split('|').pop()?.trim() : '60s descanso'}
                    </Text>
                  </View>
                </View>
              </View>
            ))}

            <TouchableOpacity
              style={[
                styles.finishWorkoutNeonBtn,
                isTodayWorkoutAlreadyDone && styles.finishWorkoutCompletedBtn,
              ]}
              onPress={handleFinishTodayRoutine}
              disabled={isTodayWorkoutAlreadyDone}
              activeOpacity={isTodayWorkoutAlreadyDone ? 1 : 0.8}>
              <MaterialCommunityIcons
                name={isTodayWorkoutAlreadyDone ? 'check-decagram' : 'check-all'}
                size={22}
                color={isTodayWorkoutAlreadyDone ? '#2EF07E' : '#0B111E'}
                style={{ marginRight: 8 }}
              />
              <Text
                style={[
                  styles.finishWorkoutNeonBtnText,
                  isTodayWorkoutAlreadyDone && styles.finishWorkoutCompletedBtnText,
                ]}>
                {isTodayWorkoutAlreadyDone ? '¡Entrenamiento completado!' : 'Completar Entrenamiento de Hoy'}
              </Text>
            </TouchableOpacity>
          </>
        )}

        {/* SUB-TAB 2: PLAN SEMANAL DE 5 DÍAS */}
        {activeRoutineTab === 'Semana' && (
          <View style={styles.darkCard}>
            <Text style={styles.cardMainHeading}>Plan Semanal de 5 Días</Text>
            <Text style={styles.cardSubtitle}>Distribución óptima de grupos musculares de Lunes a Viernes.</Text>

            <View style={{ marginTop: 14 }}>
              {WEEKLY_5_DAYS_PLAN.map((item, index) => (
                <View key={index} style={styles.weeklyPlanCard}>
                  <View style={styles.weeklyDayCircle}>
                    <MaterialCommunityIcons name={item.icon} size={20} color="#2EF07E" />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.weeklyDayTitle}>{item.day}: <Text style={{ color: '#2EF07E' }}>{item.focus}</Text></Text>
                    <Text style={styles.weeklyDaySub}>{item.detail}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* SUB-TAB 3: BIBLIOTECA + EJERCICIOS PERSONALIZADOS PERSISTENTES */}
        {activeRoutineTab === 'Biblioteca' && (
          <View>
            <TouchableOpacity style={styles.neonSecondaryBtn} onPress={() => setShowAddLibraryModal(true)}>
              <Feather name="plus-circle" size={18} color="#2EF07E" style={{ marginRight: 8 }} />
              <Text style={styles.neonSecondaryBtnText}>Crear ejercicio personalizado con foto</Text>
            </TouchableOpacity>

            <Text style={[styles.sectionTitleDark, { marginBottom: 12 }]}>Ejercicios Creados por Ti ({customExercisesList.length})</Text>

            {customExercisesList.length === 0 ? (
              <View style={[styles.darkCard, { alignItems: 'center', paddingVertical: 24 }]}>
                <MaterialCommunityIcons name="dumbbell" size={36} color="#64748B" />
                <Text style={{ color: '#94A3B8', marginTop: 8, fontSize: 13, textAlign: 'center' }}>
                  Aún no tienes ejercicios personalizados guardados.{'\n'}¡Pulsa el botón superior para crear el primero!
                </Text>
              </View>
            ) : (
              customExercisesList.map((item) => (
                <View key={item.id} style={styles.exerciseCardItem}>
                  <Image source={{ uri: item.imageUri }} style={styles.exerciseImageThumb} />
                  <View style={styles.exerciseInfoContainer}>
                    <Text style={styles.exerciseCategoryCode}>{item.focus.toUpperCase()}</Text>
                    <Text style={styles.exerciseMainName}>{item.title}</Text>
                    <Text style={styles.exerciseSeriesReps}>{item.minutes} MIN  |  {item.caloriesBurned} KCAL  |  {item.focus.toUpperCase()}</Text>
                    <Text style={[styles.exerciseRestTime, { marginTop: 4 }]} numberOfLines={2}>{item.description}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    );
  };

  // --------------------------------------------------------------------------
  // VISTA 3: ALIMENTACIÓN (Imágenes reales, Receta modal, Contador dinámico)
  // --------------------------------------------------------------------------
  const renderDieta = () => {
    return (
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrowText}>ALIMENTACIÓN DE HOY</Text>
            <Text style={styles.headerTitleLarge}>Plan nutricional</Text>
          </View>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() =>
              showAlert(
                'Guía Nutricional FitLife',
                'Toca cualquier tarjeta de comida para ver sus ingredientes y receta de preparación paso a paso.',
                'food-apple-outline',
                '#2EF07E'
              )
            }>
            <Ionicons name="restaurant-outline" size={20} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        {/* Tarjeta de Contador Nutricional Dinámico */}
        <View style={styles.darkCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.cardCategoryText}>CALORÍAS CONSUMIDAS HOY</Text>
            <View style={styles.pillGreenMini}>
              <Text style={styles.pillGreenMiniText}>{Math.round((activeCalories / targetKcal) * 100)}%</Text>
            </View>
          </View>

          <View style={styles.caloriesNumberRow}>
            <Text style={styles.caloriesGiantNumber}>{activeCalories.toLocaleString()}</Text>
            <Text style={styles.caloriesTotalGoalText}>/ {targetKcal.toLocaleString()} kcal</Text>
          </View>

          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.min(100, Math.round((activeCalories / targetKcal) * 100))}%` },
              ]}
            />
          </View>

          <Text style={styles.caloriesRemainingGoalText}>
            {Math.max(0, targetKcal - activeCalories)} kcal restantes para tu meta
          </Text>

          <View style={styles.macroBarsContainer}>
            <View style={styles.macroCol}>
              <View style={styles.macroColorDotRow}>
                <View style={[styles.macroBarIndicator, { backgroundColor: '#38BDF8' }]} />
                <Text style={styles.macroLabelText}>Proteínas</Text>
              </View>
              <Text style={styles.macroCurrentValue}>{activeProtein} g</Text>
              <Text style={styles.macroGoalValue}>/ {targetProteinGrams} g</Text>
            </View>

            <View style={styles.macroCol}>
              <View style={styles.macroColorDotRow}>
                <View style={[styles.macroBarIndicator, { backgroundColor: '#2EF07E' }]} />
                <Text style={styles.macroLabelText}>Carbos</Text>
              </View>
              <Text style={styles.macroCurrentValue}>{activeCarbs} g</Text>
              <Text style={styles.macroGoalValue}>/ {targetCarbsGrams} g</Text>
            </View>

            <View style={styles.macroCol}>
              <View style={styles.macroColorDotRow}>
                <View style={[styles.macroBarIndicator, { backgroundColor: '#F59E0B' }]} />
                <Text style={styles.macroLabelText}>Grasas</Text>
              </View>
              <Text style={styles.macroCurrentValue}>
                {(completedMeals.desayuno ? 12 : 0) + (completedMeals.almuerzo ? 18 : 0) + (completedMeals.cena ? 24 : 0)} g
              </Text>
              <Text style={styles.macroGoalValue}>/ {targetFatGrams} g</Text>
            </View>
          </View>
        </View>

        <View style={styles.listSectionHeader}>
          <Text style={styles.sectionTitleDark}>En tu menú (Toca para ver receta)</Text>
          <Text style={styles.sectionCountText}>
            {Object.values(completedMeals).filter(Boolean).length} de 3 realizadas
          </Text>
        </View>

        {(['desayuno', 'almuerzo', 'cena'] as const).map((mealKey) => {
          const meal = MEAL_RECIPES[mealKey];
          const isDone = completedMeals[mealKey];

          return (
            <TouchableOpacity
              key={mealKey}
              style={styles.mealCardItem}
              activeOpacity={0.8}
              onPress={() => setShowMealModal(meal)}>
              <Image source={{ uri: meal.image }} style={styles.mealThumb} />
              <View style={styles.mealTextWrapper}>
                <Text style={styles.mealTitleBold}>{meal.title}</Text>
                <Text style={styles.mealDescription}>{meal.subtitle}</Text>
                <Text style={styles.mealCaloriesMeta}>
                  {meal.calories} KCAL  |  {meal.time.toUpperCase()}  |  {meal.protein}G PROTEÍNA
                </Text>
              </View>
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  toggleMealCompleted(mealKey);
                }}
                style={styles.checkCircleBtn}>
                <Ionicons
                  name={isDone ? 'checkmark-circle' : 'ellipse-outline'}
                  size={26}
                  color={isDone ? '#2EF07E' : '#334155'}
                />
              </TouchableOpacity>
            </TouchableOpacity>
          );
        })}

        <View style={{ height: 100 }} />
      </ScrollView>
    );
  };

  // --------------------------------------------------------------------------
  // VISTA 4: PERFIL (Filtro nombres, Membresía selector 3 planes, QR)
  // --------------------------------------------------------------------------
  const renderPerfil = () => {
    return (
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrowText}>MI CUENTA</Text>
            <Text style={styles.headerTitleLarge}>Mi perfil</Text>
          </View>
          <TouchableOpacity style={styles.headerIconBtn} onPress={handleLogout}>
            <Feather name="log-out" size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>

        {/* Avatar Central */}
        <View style={styles.profileAvatarHero}>
          <TouchableOpacity onPress={pickAvatarImage} style={styles.avatarGlowCircle}>
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.avatarImgReal} />
            ) : (
              <View style={styles.avatarDefaultPlaceholder}>
                <Ionicons name="person" size={48} color="#94A3B8" />
              </View>
            )}
            <View style={styles.pencilEditBadge}>
              <MaterialCommunityIcons name="pencil" size={14} color="#0B111E" />
            </View>
          </TouchableOpacity>
          <Text style={styles.profileHeroName}>{userName || 'Mi Perfil'}</Text>
          <Text style={styles.profileHeroSub}>Miembro desde {memberSince}</Text>
        </View>

        {/* Selector de Membresía Funcional (Básico, Intermedio, Pro) */}
        <View style={[styles.darkCard, { marginBottom: 16 }]}>
          <Text style={styles.cardCategoryText}>PLAN DE MEMBRESÍA</Text>
          <Text style={[styles.cardMainHeading, { fontSize: 17 }]}>Elige tu paquete FitLife</Text>

          <View style={styles.membershipOptionsContainer}>
            {(['Básico', 'Intermedio', 'Pro'] as const).map((tier) => (
              <TouchableOpacity
                key={tier}
                style={[
                  styles.tierButtonCard,
                  membershipTier === tier && styles.tierButtonCardActive,
                ]}
                onPress={() => handleSelectMembershipTier(tier)}>
                <MaterialCommunityIcons
                  name={tier === 'Pro' ? 'crown' : tier === 'Intermedio' ? 'shield-star' : 'account-check'}
                  size={22}
                  color={membershipTier === tier ? '#0B111E' : '#2EF07E'}
                />
                <Text
                  style={[
                    styles.tierButtonTitle,
                    membershipTier === tier && styles.tierButtonTitleActive,
                  ]}>
                  {tier}
                </Text>
                <Text
                  style={[
                    styles.tierButtonDesc,
                    membershipTier === tier && { color: '#0B111E', opacity: 0.8 },
                  ]}>
                  {tier === 'Pro' ? 'Acceso 24/7' : tier === 'Intermedio' ? 'Total' : 'Estándar'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 3 Métricas: Plan, Sesiones, Semanas */}
        <View style={styles.profileStatsRow}>
          <View style={styles.profileStatBox}>
            <Text style={[styles.profileStatNumber, { color: '#2EF07E' }]}>{membershipTier}</Text>
            <Text style={styles.profileStatSubLabel}>Membresía</Text>
          </View>
          <View style={styles.profileStatBox}>
            <Text style={styles.profileStatNumber}>{progressDays}</Text>
            <Text style={styles.profileStatSubLabel}>Sesiones</Text>
          </View>
          <View style={styles.profileStatBox}>
            <Text style={styles.profileStatNumber}>0{targetWeeks}</Text>
            <Text style={styles.profileStatSubLabel}>Semanas</Text>
          </View>
        </View>

        {/* 6. DATOS PERSONALES CON RECORTES (TRIM) Y LÍMITES DE LONGITUD */}
        <View style={styles.personalDataContainer}>
          <Text style={styles.personalDataTitle}>Datos personales</Text>
          <Text style={styles.personalDataSub}>Valores protegidos con límites numéricos biológicos.</Text>

          <Text style={styles.darkInputLabel}>Nombre completo</Text>
          <View style={styles.darkInputRowWrapper}>
            <TextInput
              style={styles.darkTextInput}
              value={userName}
              onChangeText={setUserName}
              maxLength={35}
              placeholderTextColor="#64748B"
            />
            <MaterialCommunityIcons name="shield-check" size={18} color="#2EF07E" />
          </View>

          <View style={styles.threeInputsRow}>
            <View style={styles.statInputBox}>
              <Text style={styles.statInputTopLabel}>Edad</Text>
              <View style={styles.statInputValueRow}>
                <TextInput
                  style={styles.statInnerInput}
                  value={userAge}
                  onChangeText={setUserAge}
                  keyboardType="numeric"
                  maxLength={3}
                />
                <Text style={styles.statUnitText}>años</Text>
              </View>
            </View>

            <View style={styles.statInputBox}>
              <Text style={styles.statInputTopLabel}>Peso</Text>
              <View style={styles.statInputValueRow}>
                <TextInput
                  style={styles.statInnerInput}
                  value={userWeight}
                  onChangeText={setUserWeight}
                  keyboardType="numeric"
                  maxLength={4}
                />
                <Text style={styles.statUnitText}>kg</Text>
              </View>
            </View>

            <View style={styles.statInputBox}>
              <Text style={styles.statInputTopLabel}>Altura</Text>
              <View style={styles.statInputValueRow}>
                <TextInput
                  style={styles.statInnerInput}
                  value={userHeight}
                  onChangeText={setUserHeight}
                  keyboardType="numeric"
                  maxLength={4}
                />
                <Text style={styles.statUnitText}>cm</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity style={styles.neonSaveButton} onPress={handleSaveProfile}>
            <Ionicons name="checkmark" size={20} color="#0B111E" style={{ marginRight: 6 }} />
            <Text style={styles.neonSaveButtonText}>Guardar cambios</Text>
          </TouchableOpacity>

          <View style={styles.securityLegendRow}>
            <Ionicons name="lock-closed-outline" size={14} color="#64748B" style={{ marginRight: 6 }} />
            <Text style={styles.securityLegendText}>Filtro de seguridad y datos protegidos en tu dispositivo.</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.darkLogoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color="#EF4444" style={{ marginRight: 8 }} />
          <Text style={styles.darkLogoutBtnText}>Cerrar Sesión</Text>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>
    );
  };
  // --------------------------------------------------------------------------
  // VISTA 1: HOME (Inicio)
  // --------------------------------------------------------------------------
  const renderInicio = () => {
    const currentPeopleCount = Math.round((occupancyPercent / 100) * TOTAL_GYM_CAPACITY);
    const greetingName = userName.trim().split(' ')[0] || 'Atleta';

    let aforoStatusText = 'Aforo moderado';
    let aforoColor = '#2EF07E';

    if (occupancyPercent >= 70) {
      aforoStatusText = 'Aforo alto';
      aforoColor = '#F59E0B';
    } else if (occupancyPercent < 50) {
      aforoStatusText = 'Poco concurrido';
      aforoColor = '#2EF07E';
    }

    return (
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* 4. ENCABEZADO DE FECHA DINÁMICO EN ESPAÑOL */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrowText}>{getFormattedTodayHeader()}</Text>
            <Text style={styles.headerTitleLarge}>Vamos, {greetingName}</Text>
          </View>
          <TouchableOpacity style={styles.headerIconBtn} onPress={() => setShowNotificationsModal(true)}>
            <Ionicons name="notifications-outline" size={20} color="#94A3B8" />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>

        {/* Tarjeta Destacada de Entrenamiento (Hero Workout Card - Estilo Prototipo David) */}
        <TouchableOpacity
          style={styles.heroWorkoutCard}
          activeOpacity={0.9}
          onPress={() => setActiveNav('Rutinas')}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=800&auto=format&fit=crop' }}
            style={styles.heroWorkoutBgImage}
          />
          <View style={styles.heroWorkoutOverlay} />
          <View style={styles.heroWorkoutContent}>
            <View style={styles.heroBadgeRow}>
              <View style={styles.heroCategoryPill}>
                <Text style={styles.heroCategoryPillText}>ENTRENAMIENTO DE HOY</Text>
              </View>
              <View style={styles.heroTimeBadge}>
                <Ionicons name="time-outline" size={13} color="#2EF07E" style={{ marginRight: 4 }} />
                <Text style={styles.heroTimeBadgeText}>45 MIN</Text>
              </View>
            </View>

            <View style={{ marginVertical: 8 }}>
              <Text style={styles.heroWorkoutTitle}>Pecho & Tríceps · Fuerza</Text>
              <Text style={styles.heroWorkoutMeta}>5 EJERCICIOS  |  4 SERIES  |  90s DESCANSO</Text>
            </View>

            <View style={styles.heroWorkoutBtnRow}>
              <View style={styles.heroActionBtn}>
                <Text style={styles.heroActionBtnText}>Ver Rutina Completa</Text>
                <Feather name="arrow-right" size={15} color="#0B111E" style={{ marginLeft: 6 }} />
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {/* Tarjeta: Espacio para ti / Aforo en vivo dinámico */}
        <View style={styles.darkCard}>
          <View style={styles.cardTwoColumns}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.cardCategoryText}>TU GIMNASIO, AHORA</Text>
              <Text style={styles.cardMainHeading}>Espacio para ti</Text>
              <Text style={styles.cardSubtitle}>Entrena a tu ritmo con plan {membershipTier}.</Text>

              <View
                style={[
                  styles.capacityPill,
                  { backgroundColor: aforoColor === '#2EF07E' ? 'rgba(46, 240, 126, 0.1)' : 'rgba(245, 158, 11, 0.12)' },
                ]}>
                <View style={[styles.pillGreenDot, { backgroundColor: aforoColor }]} />
                <Text style={[styles.pillGreenText, { color: aforoColor }]}>{aforoStatusText}</Text>
              </View>

              <Text style={styles.liveCountText}>
                {currentPeopleCount} de {TOTAL_GYM_CAPACITY} personas <Text style={[styles.mutedDot, { color: aforoColor }]}>·</Text> En vivo
              </Text>
            </View>

            {/* Anillo de Ocupación circular dinámico */}
            <View style={[styles.circleProgressRing, { borderColor: aforoColor }]}>
              <Text style={styles.circlePercentNumber}>{occupancyPercent}%</Text>
              <Text style={styles.circlePercentLabel}>ocupación</Text>
            </View>
          </View>
        </View>

        {/* Botón Verde Neón: Mostrar QR Real */}
        <TouchableOpacity style={styles.neonQrButton} onPress={() => setShowQrModal(true)}>
          <View style={styles.neonQrContent}>
            <MaterialCommunityIcons name="qrcode-scan" size={22} color="#0B111E" style={{ marginRight: 10 }} />
            <Text style={styles.neonQrText}>Mostrar QR de Acceso</Text>
          </View>
          <Feather name="chevron-right" size={22} color="#0B111E" />
        </TouchableOpacity>

        {/* Fila de 2 Tarjetas: Calentar & Agua con incrementos limpios */}
        <View style={styles.twoCardsRow}>
          <TouchableOpacity style={styles.squareCard} onPress={() => setShowWarmupModal(true)}>
            <View style={styles.squareCardHeader}>
              <View style={styles.subtleIconBox}>
                <MaterialCommunityIcons name="lightning-bolt-outline" size={20} color="#2EF07E" />
              </View>
              <Feather name="arrow-up-right" size={18} color="#64748B" />
            </View>
            <Text style={styles.squareCardTitle}>Calentar</Text>
            <Text style={styles.squareCardSub}>5 min · Movilidad activa</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.squareCard} onPress={handleAddWater}>
            <View style={styles.squareCardHeader}>
              <View style={styles.subtleIconBox}>
                <Ionicons name="water-outline" size={20} color="#2EF07E" />
              </View>
              <View style={styles.circlePlusBtn}>
                <Feather name="plus" size={16} color="#0B111E" />
              </View>
            </View>
            <Text style={styles.squareCardTitle}>Agua</Text>
            <Text style={styles.squareCardSub}>{formatLiters(waterMilliliters)} / 2.5 L</Text>
          </TouchableOpacity>
        </View>

        {/* 2. Tarjeta Interactiva: Monitor de Ritmo Cardíaco & Cardio en Inicio */}
        <TouchableOpacity
          style={styles.cardioHomeCard}
          activeOpacity={0.85}
          onPress={() => setShowCardioModal(true)}>
          <View style={styles.cardioHomeCardHeader}>
            <View style={styles.subtleIconBoxPulse}>
              <MaterialCommunityIcons name="heart-pulse" size={24} color="#2EF07E" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.cardCategoryText}>MONITOR CARDIOVASCULAR</Text>
              <Text style={styles.cardMainHeading}>Ritmo Cardíaco & Cardio</Text>
            </View>
            <View style={styles.cardioPillBadge}>
              <View
                style={[
                  styles.pillGreenDot,
                  { backgroundColor: isCardioMonitoring ? '#2EF07E' : '#64748B' },
                ]}
              />
              <Text style={[styles.cardioPillText, !isCardioMonitoring && { color: '#94A3B8' }]}>
                {isCardioMonitoring ? 'En vivo' : 'Abrir'}
              </Text>
            </View>
          </View>

          <View style={styles.cardioSummaryRow}>
            <View style={styles.cardioSummaryItem}>
              <Text style={styles.cardioSummaryLabel}>Actividad</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <MaterialCommunityIcons
                  name={
                    (cardioRecord ? cardioRecord.activity : selectedCardioActivity) === 'Bicicleta'
                      ? 'bike'
                      : (cardioRecord ? cardioRecord.activity : selectedCardioActivity) === 'Remo'
                      ? 'rowing'
                      : (cardioRecord ? cardioRecord.activity : selectedCardioActivity) === 'Escalera'
                      ? 'stairs'
                      : (cardioRecord ? cardioRecord.activity : selectedCardioActivity) === 'Elíptica'
                      ? 'walk'
                      : 'run'
                  }
                  size={16}
                  color="#2EF07E"
                  style={{ marginRight: 6 }}
                />
                <Text style={styles.cardioSummaryValue}>
                  {cardioRecord ? cardioRecord.activity : selectedCardioActivity}
                </Text>
              </View>
            </View>

            <View style={styles.cardioSummaryDivider} />

            <View style={styles.cardioSummaryItem}>
              <Text style={styles.cardioSummaryLabel}>Pulsaciones</Text>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 4 }}>
                <Text style={styles.cardioBpmBig}>
                  {cardioRecord ? cardioRecord.bpm : cardioBpm}
                </Text>
                <Text style={styles.cardioBpmUnit}> BPM</Text>
              </View>
            </View>

            <View style={styles.cardioArrowCircle}>
              <Feather name="chevron-right" size={18} color="#2EF07E" />
            </View>
          </View>
        </TouchableOpacity>

        {/* Tarjeta Sigue Sumando */}
        <View style={styles.darkCardMotivation}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.cardCategoryText}>SIGUE SUMANDO</Text>
              <Text style={styles.motivationHeading}>Tu mejor versión,{'\n'}un día a la vez.</Text>
              <Text style={styles.motivationSub}>
                Llevas {progressDays} de {targetDays} sesiones esta semana ({Math.min(100, Math.round((progressDays / (parseInt(targetDays, 10) || 5)) * 100))}%)
              </Text>
              {isTodayWorkoutAlreadyDone && (
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                  <Ionicons name="checkmark-circle" size={14} color="#2EF07E" style={{ marginRight: 4 }} />
                  <Text style={{ color: '#2EF07E', fontSize: 11, fontWeight: '700' }}>Sesión de hoy finalizada</Text>
                </View>
              )}
            </View>
            <View style={styles.lightningCircle}>
              <MaterialCommunityIcons name="lightning-bolt" size={24} color="#2EF07E" />
            </View>
          </View>

          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.min(100, Math.round((progressDays / (parseInt(targetDays, 10) || 5)) * 100))}%` },
              ]}
            />
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    );
  };

  // --------------------------------------------------------------------------
  // VISTA 2: RUTINAS (Exactamente 5 ejercicios + Plan Semanal + Modal Empezar)
  // --------------------------------------------------------------------------
  const renderRutinas = () => {
    return (
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrowText}>TU ENTRENAMIENTO</Text>
            <Text style={styles.headerTitleLarge}>Tus rutinas</Text>
          </View>
          <View style={styles.weekBadge}>
            <Text style={styles.weekBadgeText}>SEMANA 0{targetWeeks}</Text>
          </View>
        </View>

        {/* Selector de Tabs Cápsula */}
        <View style={styles.capsuleTabsContainer}>
          {(['Hoy', 'Semana', 'Biblioteca'] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.capsuleTab, activeRoutineTab === tab && styles.capsuleTabActive]}
              onPress={() => setActiveRoutineTab(tab)}>
              <Text style={[styles.capsuleTabText, activeRoutineTab === tab && styles.capsuleTabTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* SUB-TAB 1: HOY */}
        {activeRoutineTab === 'Hoy' && (
          <>
            {/* Banner Destacado Monocromático con Overlay (Estilo Prototipo David) */}
            <View style={styles.sessionHeroCard}>
              <Image
                source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop' }}
                style={styles.sessionHeroBgImage}
              />
              <View style={styles.sessionHeroOverlay} />
              <View style={styles.sessionHeroContent}>
                <View style={styles.heroCategoryPill}>
                  <Text style={styles.heroCategoryPillText}>RUTINA DEL DÍA</Text>
                </View>
                <Text style={styles.sessionHeroTitle}>Fuerza · Tren Superior</Text>
                <Text style={styles.sessionHeroMeta}>
                  45 MIN  |  5 EJERCICIOS  |  NIVEL PRO
                </Text>
              </View>
            </View>

            <View style={styles.listSectionHeader}>
              <Text style={styles.sectionTitleDark}>Tu sesión de hoy</Text>
              <Text style={styles.sectionCountText}>
                {todayExercises.filter((e) => e.completed).length} de {todayExercises.length} completados
              </Text>
            </View>

            {todayExercises.map((exercise) => (
              <View key={exercise.id} style={styles.exerciseCardItem}>
                <Image source={{ uri: exercise.image }} style={styles.exerciseImageThumb} />
                <View style={styles.exerciseInfoContainer}>
                  <Text style={styles.exerciseCategoryCode}>{exercise.code}</Text>
                  <Text style={styles.exerciseMainName}>{exercise.title}</Text>
                  <Text style={styles.exerciseSeriesReps}>{exercise.details}</Text>

                  <View style={styles.exerciseActionRow}>
                    <TouchableOpacity
                      style={[
                        styles.exerciseStartBtn,
                        exercise.completed && { backgroundColor: '#132A20', borderWidth: 1, borderColor: '#2EF07E' },
                      ]}
                      onPress={() => {
                        setActiveExerciseModal(exercise);
                        setExerciseTimer(exercise.restSeconds || 60);
                        setIsTimerRunning(false);
                      }}>
                      <Ionicons
                        name={exercise.completed ? 'checkmark-circle' : 'play'}
                        size={14}
                        color={exercise.completed ? '#2EF07E' : '#0B111E'}
                        style={{ marginRight: 4 }}
                      />
                      <Text
                        style={[
                          styles.exerciseStartBtnText,
                          exercise.completed && { color: '#2EF07E' },
                        ]}>
                        {exercise.completed ? 'Hecho (Ver)' : 'Empezar'}
                      </Text>
                    </TouchableOpacity>
                    <Text style={styles.exerciseRestTime}>
                      {exercise.details.includes('|') ? exercise.details.split('|').pop()?.trim() : '60s descanso'}
                    </Text>
                  </View>
                </View>
              </View>
            ))}

            <TouchableOpacity
              style={[
                styles.finishWorkoutNeonBtn,
                isTodayWorkoutAlreadyDone && styles.finishWorkoutCompletedBtn,
              ]}
              onPress={handleFinishTodayRoutine}
              disabled={isTodayWorkoutAlreadyDone}
              activeOpacity={isTodayWorkoutAlreadyDone ? 1 : 0.8}>
              <MaterialCommunityIcons
                name={isTodayWorkoutAlreadyDone ? 'check-decagram' : 'check-all'}
                size={22}
                color={isTodayWorkoutAlreadyDone ? '#2EF07E' : '#0B111E'}
                style={{ marginRight: 8 }}
              />
              <Text
                style={[
                  styles.finishWorkoutNeonBtnText,
                  isTodayWorkoutAlreadyDone && styles.finishWorkoutCompletedBtnText,
                ]}>
                {isTodayWorkoutAlreadyDone ? '¡Entrenamiento completado!' : 'Completar Entrenamiento de Hoy'}
              </Text>
            </TouchableOpacity>
          </>
        )}

        {/* SUB-TAB 2: PLAN SEMANAL DE 5 DÍAS */}
        {activeRoutineTab === 'Semana' && (
          <View style={styles.darkCard}>
            <Text style={styles.cardMainHeading}>Plan Semanal de 5 Días</Text>
            <Text style={styles.cardSubtitle}>Distribución óptima de grupos musculares de Lunes a Viernes.</Text>

            <View style={{ marginTop: 14 }}>
              {WEEKLY_5_DAYS_PLAN.map((item, index) => (
                <View key={index} style={styles.weeklyPlanCard}>
                  <View style={styles.weeklyDayCircle}>
                    <MaterialCommunityIcons name={item.icon} size={20} color="#2EF07E" />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.weeklyDayTitle}>{item.day}: <Text style={{ color: '#2EF07E' }}>{item.focus}</Text></Text>
                    <Text style={styles.weeklyDaySub}>{item.detail}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* SUB-TAB 3: BIBLIOTECA + EJERCICIOS PERSONALIZADOS PERSISTENTES */}
        {activeRoutineTab === 'Biblioteca' && (
          <View>
            <TouchableOpacity style={styles.neonSecondaryBtn} onPress={() => setShowAddLibraryModal(true)}>
              <Feather name="plus-circle" size={18} color="#2EF07E" style={{ marginRight: 8 }} />
              <Text style={styles.neonSecondaryBtnText}>Crear ejercicio personalizado con foto</Text>
            </TouchableOpacity>

            <Text style={[styles.sectionTitleDark, { marginBottom: 12 }]}>Ejercicios Creados por Ti ({customExercisesList.length})</Text>

            {customExercisesList.length === 0 ? (
              <View style={[styles.darkCard, { alignItems: 'center', paddingVertical: 24 }]}>
                <MaterialCommunityIcons name="dumbbell" size={36} color="#64748B" />
                <Text style={{ color: '#94A3B8', marginTop: 8, fontSize: 13, textAlign: 'center' }}>
                  Aún no tienes ejercicios personalizados guardados.{'\n'}¡Pulsa el botón superior para crear el primero!
                </Text>
              </View>
            ) : (
              customExercisesList.map((item) => (
                <View key={item.id} style={styles.exerciseCardItem}>
                  <Image source={{ uri: item.imageUri }} style={styles.exerciseImageThumb} />
                  <View style={styles.exerciseInfoContainer}>
                    <Text style={styles.exerciseCategoryCode}>{item.focus.toUpperCase()}</Text>
                    <Text style={styles.exerciseMainName}>{item.title}</Text>
                    <Text style={styles.exerciseSeriesReps}>{item.minutes} MIN  |  {item.caloriesBurned} KCAL  |  {item.focus.toUpperCase()}</Text>
                    <Text style={[styles.exerciseRestTime, { marginTop: 4 }]} numberOfLines={2}>{item.description}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    );
  };

  // --------------------------------------------------------------------------
  // VISTA 3: ALIMENTACIÓN (Imágenes reales, Receta modal, Contador dinámico)
  // --------------------------------------------------------------------------
  const renderDieta = () => {
    return (
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrowText}>ALIMENTACIÓN DE HOY</Text>
            <Text style={styles.headerTitleLarge}>Plan nutricional</Text>
          </View>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() =>
              showAlert(
                'Guía Nutricional FitLife',
                'Toca cualquier tarjeta de comida para ver sus ingredientes y receta de preparación paso a paso.',
                'food-apple-outline',
                '#2EF07E'
              )
            }>
            <Ionicons name="restaurant-outline" size={20} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        {/* Tarjeta de Contador Nutricional Dinámico */}
        <View style={styles.darkCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.cardCategoryText}>CALORÍAS CONSUMIDAS HOY</Text>
            <View style={styles.pillGreenMini}>
              <Text style={styles.pillGreenMiniText}>{Math.round((activeCalories / targetKcal) * 100)}%</Text>
            </View>
          </View>

          <View style={styles.caloriesNumberRow}>
            <Text style={styles.caloriesGiantNumber}>{activeCalories.toLocaleString()}</Text>
            <Text style={styles.caloriesTotalGoalText}>/ {targetKcal.toLocaleString()} kcal</Text>
          </View>

          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.min(100, Math.round((activeCalories / targetKcal) * 100))}%` },
              ]}
            />
          </View>

          <Text style={styles.caloriesRemainingGoalText}>
            {Math.max(0, targetKcal - activeCalories)} kcal restantes para tu meta
          </Text>

          <View style={styles.macroBarsContainer}>
            <View style={styles.macroCol}>
              <View style={styles.macroColorDotRow}>
                <View style={[styles.macroBarIndicator, { backgroundColor: '#38BDF8' }]} />
                <Text style={styles.macroLabelText}>Proteínas</Text>
              </View>
              <Text style={styles.macroCurrentValue}>{activeProtein} g</Text>
              <Text style={styles.macroGoalValue}>/ {targetProteinGrams} g</Text>
            </View>

            <View style={styles.macroCol}>
              <View style={styles.macroColorDotRow}>
                <View style={[styles.macroBarIndicator, { backgroundColor: '#2EF07E' }]} />
                <Text style={styles.macroLabelText}>Carbos</Text>
              </View>
              <Text style={styles.macroCurrentValue}>{activeCarbs} g</Text>
              <Text style={styles.macroGoalValue}>/ {targetCarbsGrams} g</Text>
            </View>

            <View style={styles.macroCol}>
              <View style={styles.macroColorDotRow}>
                <View style={[styles.macroBarIndicator, { backgroundColor: '#F59E0B' }]} />
                <Text style={styles.macroLabelText}>Grasas</Text>
              </View>
              <Text style={styles.macroCurrentValue}>
                {(completedMeals.desayuno ? 12 : 0) + (completedMeals.almuerzo ? 18 : 0) + (completedMeals.cena ? 24 : 0)} g
              </Text>
              <Text style={styles.macroGoalValue}>/ {targetFatGrams} g</Text>
            </View>
          </View>
        </View>

        <View style={styles.listSectionHeader}>
          <Text style={styles.sectionTitleDark}>En tu menú (Toca para ver receta)</Text>
          <Text style={styles.sectionCountText}>
            {Object.values(completedMeals).filter(Boolean).length} de 3 realizadas
          </Text>
        </View>

        {(['desayuno', 'almuerzo', 'cena'] as const).map((mealKey) => {
          const meal = MEAL_RECIPES[mealKey];
          const isDone = completedMeals[mealKey];

          return (
            <TouchableOpacity
              key={mealKey}
              style={styles.mealCardItem}
              activeOpacity={0.8}
              onPress={() => setShowMealModal(meal)}>
              <Image source={{ uri: meal.image }} style={styles.mealThumb} />
              <View style={styles.mealTextWrapper}>
                <Text style={styles.mealTitleBold}>{meal.title}</Text>
                <Text style={styles.mealDescription}>{meal.subtitle}</Text>
                <Text style={styles.mealCaloriesMeta}>
                  {meal.calories} KCAL  |  {meal.time.toUpperCase()}  |  {meal.protein}G PROTEÍNA
                </Text>
              </View>
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  toggleMealCompleted(mealKey);
                }}
                style={styles.checkCircleBtn}>
                <Ionicons
                  name={isDone ? 'checkmark-circle' : 'ellipse-outline'}
                  size={26}
                  color={isDone ? '#2EF07E' : '#334155'}
                />
              </TouchableOpacity>
            </TouchableOpacity>
          );
        })}

        <View style={{ height: 100 }} />
      </ScrollView>
    );
  };

  // --------------------------------------------------------------------------
  // VISTA 4: PERFIL (Filtro nombres, Membresía selector 3 planes, QR)
  // --------------------------------------------------------------------------
  const renderPerfil = () => {
    return (
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrowText}>MI CUENTA</Text>
            <Text style={styles.headerTitleLarge}>Mi perfil</Text>
          </View>
          <TouchableOpacity style={styles.headerIconBtn} onPress={handleLogout}>
            <Feather name="log-out" size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>

        {/* Avatar Central */}
        <View style={styles.profileAvatarHero}>
          <TouchableOpacity onPress={pickAvatarImage} style={styles.avatarGlowCircle}>
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.avatarImgReal} />
            ) : (
              <View style={styles.avatarDefaultPlaceholder}>
                <Ionicons name="person" size={48} color="#94A3B8" />
              </View>
            )}
            <View style={styles.pencilEditBadge}>
              <MaterialCommunityIcons name="pencil" size={14} color="#0B111E" />
            </View>
          </TouchableOpacity>
          <Text style={styles.profileHeroName}>{userName || 'Mi Perfil'}</Text>
          <Text style={styles.profileHeroSub}>Miembro desde {memberSince}</Text>
        </View>

        {/* Selector de Membresía Funcional (Básico, Intermedio, Pro) */}
        <View style={[styles.darkCard, { marginBottom: 16 }]}>
          <Text style={styles.cardCategoryText}>PLAN DE MEMBRESÍA</Text>
          <Text style={[styles.cardMainHeading, { fontSize: 17 }]}>Elige tu paquete FitLife</Text>

          <View style={styles.membershipOptionsContainer}>
            {(['Básico', 'Intermedio', 'Pro'] as const).map((tier) => (
              <TouchableOpacity
                key={tier}
                style={[
                  styles.tierButtonCard,
                  membershipTier === tier && styles.tierButtonCardActive,
                ]}
                onPress={() => handleSelectMembershipTier(tier)}>
                <MaterialCommunityIcons
                  name={tier === 'Pro' ? 'crown' : tier === 'Intermedio' ? 'shield-star' : 'account-check'}
                  size={22}
                  color={membershipTier === tier ? '#0B111E' : '#2EF07E'}
                />
                <Text
                  style={[
                    styles.tierButtonTitle,
                    membershipTier === tier && styles.tierButtonTitleActive,
                  ]}>
                  {tier}
                </Text>
                <Text
                  style={[
                    styles.tierButtonDesc,
                    membershipTier === tier && { color: '#0B111E', opacity: 0.8 },
                  ]}>
                  {tier === 'Pro' ? 'Acceso 24/7' : tier === 'Intermedio' ? 'Total' : 'Estándar'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 3 Métricas: Plan, Sesiones, Semanas */}
        <View style={styles.profileStatsRow}>
          <View style={styles.profileStatBox}>
            <Text style={[styles.profileStatNumber, { color: '#2EF07E' }]}>{membershipTier}</Text>
            <Text style={styles.profileStatSubLabel}>Membresía</Text>
          </View>
          <View style={styles.profileStatBox}>
            <Text style={styles.profileStatNumber}>{progressDays}</Text>
            <Text style={styles.profileStatSubLabel}>Sesiones</Text>
          </View>
          <View style={styles.profileStatBox}>
            <Text style={styles.profileStatNumber}>0{targetWeeks}</Text>
            <Text style={styles.profileStatSubLabel}>Semanas</Text>
          </View>
        </View>

        {/* 6. DATOS PERSONALES CON RECORTES (TRIM) Y LÍMITES DE LONGITUD */}
        <View style={styles.personalDataContainer}>
          <Text style={styles.personalDataTitle}>Datos personales</Text>
          <Text style={styles.personalDataSub}>Valores protegidos con límites numéricos biológicos.</Text>

          <Text style={styles.darkInputLabel}>Nombre completo</Text>
          <View style={styles.darkInputRowWrapper}>
            <TextInput
              style={styles.darkTextInput}
              value={userName}
              onChangeText={setUserName}
              maxLength={35}
              placeholderTextColor="#64748B"
            />
            <MaterialCommunityIcons name="shield-check" size={18} color="#2EF07E" />
          </View>

          <View style={styles.threeInputsRow}>
            <View style={styles.statInputBox}>
              <Text style={styles.statInputTopLabel}>Edad</Text>
              <View style={styles.statInputValueRow}>
                <TextInput
                  style={styles.statInnerInput}
                  value={userAge}
                  onChangeText={setUserAge}
                  keyboardType="numeric"
                  maxLength={3}
                />
                <Text style={styles.statUnitText}>años</Text>
              </View>
            </View>

            <View style={styles.statInputBox}>
              <Text style={styles.statInputTopLabel}>Peso</Text>
              <View style={styles.statInputValueRow}>
                <TextInput
                  style={styles.statInnerInput}
                  value={userWeight}
                  onChangeText={setUserWeight}
                  keyboardType="numeric"
                  maxLength={4}
                />
                <Text style={styles.statUnitText}>kg</Text>
              </View>
            </View>

            <View style={styles.statInputBox}>
              <Text style={styles.statInputTopLabel}>Altura</Text>
              <View style={styles.statInputValueRow}>
                <TextInput
                  style={styles.statInnerInput}
                  value={userHeight}
                  onChangeText={setUserHeight}
                  keyboardType="numeric"
                  maxLength={4}
                />
                <Text style={styles.statUnitText}>cm</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity style={styles.neonSaveButton} onPress={handleSaveProfile}>
            <Ionicons name="checkmark" size={20} color="#0B111E" style={{ marginRight: 6 }} />
            <Text style={styles.neonSaveButtonText}>Guardar cambios</Text>
          </TouchableOpacity>

          <View style={styles.securityLegendRow}>
            <Ionicons name="lock-closed-outline" size={14} color="#64748B" style={{ marginRight: 6 }} />
            <Text style={styles.securityLegendText}>Filtro de seguridad y datos protegidos en tu dispositivo.</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.darkLogoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color="#EF4444" style={{ marginRight: 8 }} />
          <Text style={styles.darkLogoutBtnText}>Cerrar Sesión</Text>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>
    );
  };
const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#0B111E',
  },
  contentArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 54,
  },

  // Encabezados
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  eyebrowText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2EF07E',
    letterSpacing: 1.2,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  headerTitleLarge: {
    fontSize: 27,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.6,
  },
  headerIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#121A2C',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#1D273C',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2EF07E',
  },

  // Tarjetas principales oscuras (Estilo Prototipo David)
  darkCard: {
    backgroundColor: '#121A2C',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1D273C',
    marginBottom: 16,
  },
  cardTwoColumns: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardCategoryText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2EF07E',
    letterSpacing: 1.1,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  cardMainHeading: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#8E9EB5',
    lineHeight: 18,
    marginBottom: 14,
  },
  capacityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(46, 240, 126, 0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 10,
  },
  pillGreenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2EF07E',
    marginRight: 6,
  },
  pillGreenText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2EF07E',
  },
  liveCountText: {
    fontSize: 11,
    color: '#7E8B9F',
  },
  mutedDot: {
    color: '#2EF07E',
    fontWeight: 'bold',
  },

  // --------------------------------------------------------------------------
  // HERO WORKOUT CARD (Estilo Prototipo David: Tarjeta Destacada Oscura)
  // --------------------------------------------------------------------------
  heroWorkoutCard: {
    height: 185,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1E2B42',
    backgroundColor: '#121A2C',
  },
  heroWorkoutBgImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    backgroundColor: '#0B111E',
  },
  heroWorkoutOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(9, 14, 24, 0.82)',
  },
  heroWorkoutContent: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  heroBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroCategoryPill: {
    backgroundColor: 'rgba(46, 240, 126, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(46, 240, 126, 0.35)',
  },
  heroCategoryPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#2EF07E',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  heroTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  heroTimeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  heroWorkoutTitle: {
    fontSize: 21,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  heroWorkoutMeta: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2EF07E',
    letterSpacing: 0.6,
    marginTop: 4,
  },
  heroWorkoutBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2EF07E',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  heroActionBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0B111E',
  },

  // Anillo de ocupación
  circleProgressRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 5,
    borderColor: '#2EF07E',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0D1424',
  },
  circlePercentNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  circlePercentLabel: {
    fontSize: 9,
    color: '#7E8B9F',
    marginTop: -2,
  },

  // Botón QR Neón
  neonQrButton: {
    backgroundColor: '#2EF07E',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  neonQrContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  neonQrText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0B111E',
  },

  // 2 Tarjetas (Calentar & Agua)
  twoCardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  squareCard: {
    flex: 1,
    backgroundColor: '#121A2C',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1D273C',
    marginRight: 8,
  },
  squareCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  subtleIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(46, 240, 126, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circlePlusBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#2EF07E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  squareCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  squareCardSub: {
    fontSize: 12,
    color: '#7E8B9F',
  },

  // Motivación Sigue Sumando
  darkCardMotivation: {
    backgroundColor: '#121A2C',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1D273C',
    marginBottom: 20,
  },
  motivationHeading: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    marginVertical: 4,
    lineHeight: 22,
  },
  motivationSub: {
    fontSize: 11,
    color: '#7E8B9F',
    marginTop: 2,
  },
  lightningCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(46, 240, 126, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: '#1C273C',
    borderRadius: 3,
    marginTop: 16,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#2EF07E',
    borderRadius: 3,
  },

  // RUTINAS: Tabs Cápsula
  capsuleTabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#121A2C',
    borderRadius: 25,
    padding: 4,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#1D273C',
  },
  capsuleTab: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 20,
  },
  capsuleTabActive: {
    backgroundColor: '#2EF07E',
  },
  capsuleTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#7E8B9F',
  },
  capsuleTabTextActive: {
    color: '#0B111E',
    fontWeight: '800',
  },
  weekBadge: {
    backgroundColor: '#121A2C',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1D273C',
  },
  weekBadgeText: {
    fontSize: 11,
    color: '#2EF07E',
    fontWeight: '700',
  },
  // ── Hero banner de Rutinas (sub-tab Hoy) — Estilo Prototipo David ──
  sessionHeroCard: {
    height: 170,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#1E2B42',
    backgroundColor: '#121A2C',
  },
  sessionHeroBgImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    backgroundColor: '#0B111E',
  },
  sessionHeroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(9, 14, 24, 0.80)',
  },
  sessionHeroContent: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  sessionHeroTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  sessionHeroMeta: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2EF07E',
    letterSpacing: 0.6,
    marginTop: 4,
  },
  // ── Banner clásico de sesión ──
  sessionBannerCard: {
    backgroundColor: '#121A2C',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1D273C',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sessionBannerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
  },
  sessionBannerSub: {
    fontSize: 12,
    color: '#7E8B9F',
    marginTop: 4,
  },
  clockIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(46, 240, 126, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 4,
  },
  sectionTitleDark: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  sectionCountText: {
    fontSize: 12,
    color: '#7E8B9F',
  },

  // 7. IMÁGENES Y RESILIENCIA: Fondo seguro para evitar parpadeos blancos
  exerciseCardItem: {
    backgroundColor: '#121A2C',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1D273C',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseImageThumb: {
    width: 72,
    height: 72,
    borderRadius: 14,
    backgroundColor: '#1A2333',
  },
  exerciseInfoContainer: {
    flex: 1,
    marginLeft: 14,
  },
  exerciseCategoryCode: {
    fontSize: 9,
    fontWeight: '700',
    color: '#7E8B9F',
    letterSpacing: 0.8,
  },
  exerciseMainName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
  },
  exerciseSeriesReps: {
    fontSize: 12,
    color: '#7E8B9F',
    marginTop: 2,
  },
  exerciseActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  exerciseStartBtn: {
    backgroundColor: '#2EF07E',
    borderRadius: 10,
    paddingVertical: 5,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  exerciseStartBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B111E',
  },
  exerciseRestTime: {
    fontSize: 11,
    color: '#64748B',
  },
  finishWorkoutNeonBtn: {
    backgroundColor: '#2EF07E',
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  finishWorkoutNeonBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0B111E',
  },
  finishWorkoutCompletedBtn: {
    backgroundColor: '#121A2C',
    borderWidth: 1.5,
    borderColor: '#2EF07E',
  },
  finishWorkoutCompletedBtnText: {
    color: '#2EF07E',
  },
  neonSecondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2EF07E',
    borderRadius: 14,
    paddingVertical: 12,
    marginBottom: 16,
    backgroundColor: 'rgba(46, 240, 126, 0.05)',
  },
  neonSecondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2EF07E',
  },

  // Plan Semanal
  weeklyPlanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1424',
    padding: 12,
    borderRadius: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#1D273C',
  },
  weeklyDayCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(46, 240, 126, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weeklyDayTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  weeklyDaySub: {
    fontSize: 11,
    color: '#7E8B9F',
    marginTop: 2,
  },

  // NUTRICIÓN
  pillGreenMini: {
    backgroundColor: 'rgba(46, 240, 126, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  pillGreenMiniText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2EF07E',
  },
  caloriesNumberRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 10,
  },
  caloriesGiantNumber: {
    fontSize: 34,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  caloriesTotalGoalText: {
    fontSize: 14,
    color: '#7E8B9F',
    marginLeft: 6,
  },
  caloriesRemainingGoalText: {
    fontSize: 11,
    color: '#2EF07E',
    marginTop: 10,
    fontWeight: '600',
  },
  macroBarsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#1A2333',
  },
  macroCol: {
    flex: 1,
  },
  macroColorDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  macroBarIndicator: {
    width: 14,
    height: 4,
    borderRadius: 2,
    marginRight: 6,
  },
  macroLabelText: {
    fontSize: 11,
    color: '#7E8B9F',
  },
  macroCurrentValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  macroGoalValue: {
    fontSize: 11,
    color: '#64748B',
  },

  // Tarjetas de Comidas
  mealCardItem: {
    backgroundColor: '#121A2C',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1D273C',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  mealThumb: {
    width: 64,
    height: 64,
    borderRadius: 14,
    backgroundColor: '#1A2333',
  },
  mealTextWrapper: {
    flex: 1,
    marginLeft: 14,
  },
  mealTitleBold: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  mealDescription: {
    fontSize: 12,
    color: '#7E8B9F',
    marginTop: 2,
  },
  mealCaloriesMeta: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
  },
  checkCircleBtn: {
    padding: 4,
  },

  // PERFIL & MEMBRESÍA
  profileAvatarHero: {
    alignItems: 'center',
    marginVertical: 16,
  },
  avatarGlowCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2.5,
    borderColor: '#2EF07E',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 12,
  },
  avatarImgReal: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#1A2333',
  },
  avatarDefaultPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#121A2C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pencilEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#2EF07E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#0B111E',
  },
  profileHeroName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  profileHeroSub: {
    fontSize: 12,
    color: '#7E8B9F',
    marginTop: 2,
  },
  membershipOptionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  tierButtonCard: {
    flex: 1,
    backgroundColor: '#0D1424',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1D273C',
    paddingVertical: 12,
    alignItems: 'center',
    marginHorizontal: 3,
  },
  tierButtonCardActive: {
    backgroundColor: '#2EF07E',
    borderColor: '#2EF07E',
  },
  tierButtonTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 4,
  },
  tierButtonTitleActive: {
    color: '#0B111E',
  },
  tierButtonDesc: {
    fontSize: 10,
    color: '#7E8B9F',
    marginTop: 2,
  },
  profileStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  profileStatBox: {
    flex: 1,
    backgroundColor: '#121A2C',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1D273C',
    marginHorizontal: 4,
  },
  profileStatNumber: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  profileStatSubLabel: {
    fontSize: 11,
    color: '#7E8B9F',
    marginTop: 4,
  },
  personalDataContainer: {
    backgroundColor: '#121A2C',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1D273C',
    marginBottom: 16,
  },
  personalDataTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  personalDataSub: {
    fontSize: 12,
    color: '#7E8B9F',
    marginBottom: 16,
    marginTop: 2,
  },
  darkInputLabel: {
    fontSize: 12,
    color: '#7E8B9F',
    marginBottom: 6,
  },
  darkInputRowWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1424',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1D273C',
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 16,
  },
  darkTextInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  threeInputsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statInputBox: {
    flex: 1,
    backgroundColor: '#0D1424',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1D273C',
    padding: 10,
    marginHorizontal: 3,
  },
  statInputTopLabel: {
    fontSize: 10,
    color: '#7E8B9F',
    marginBottom: 4,
  },
  statInputValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  statInnerInput: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    minWidth: 28,
  },
  statUnitText: {
    color: '#7E8B9F',
    fontSize: 11,
    marginLeft: 3,
  },
  neonSaveButton: {
    backgroundColor: '#2EF07E',
    borderRadius: 16,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  neonSaveButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0B111E',
  },
  securityLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  securityLegendText: {
    fontSize: 11,
    color: '#64748B',
  },
  darkLogoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
  },
  darkLogoutBtnText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '700',
  },

  // QR Modal
  qrUserHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 18,
  },
  qrAvatarImg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#2EF07E',
    backgroundColor: '#1A2333',
  },
  qrAvatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0D1424',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#2EF07E',
  },
  qrCodeContainerBox: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrRealImage: {
    width: 220,
    height: 220,
    backgroundColor: '#FFFFFF',
  },
  validAccessPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(46, 240, 126, 0.1)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(46, 240, 126, 0.2)',
  },
  goToProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2EF07E',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginTop: 16,
    width: '100%',
  },
  goToProfileBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0B111E',
  },

  // Notificaciones Modal
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1424',
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
    width: '100%',
    borderWidth: 1,
    borderColor: '#1D273C',
  },
  notifTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  notifSub: {
    color: '#7E8B9F',
    fontSize: 12,
    marginTop: 2,
  },

  // Calentamiento Pasos
  warmupStepBox: {
    backgroundColor: '#0D1424',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#1D273C',
  },
  warmupStepNum: {
    color: '#2EF07E',
    fontSize: 11,
    fontWeight: '800',
  },
  warmupStepTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  warmupStepDesc: {
    color: '#7E8B9F',
    fontSize: 12,
    marginTop: 4,
    lineHeight: 17,
  },

  // Recetas Modal
  recipeModalImage: {
    width: '100%',
    height: 180,
    borderRadius: 16,
    backgroundColor: '#1A2333',
  },
  recipeModalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  recipeSubheader: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  ingredientText: {
    color: '#CBD5E1',
    fontSize: 13,
  },
  stepInstructionText: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 18,
  },

  // Temporizador Ejercicio Activo
  timerCardBox: {
    backgroundColor: '#0D1424',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#1D273C',
  },
  timerTitleLabel: {
    color: '#7E8B9F',
    fontSize: 12,
    fontWeight: '600',
  },
  timerCountdownNumber: {
    color: '#2EF07E',
    fontSize: 44,
    fontWeight: '900',
    marginVertical: 4,
  },
  timerControlsRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  timerControlBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginHorizontal: 6,
  },

  // Modal Base y Botones en Fila Responsivos
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContentBox: {
    backgroundColor: '#121A2C',
    borderRadius: 24,
    padding: 20,
    width: '100%',
    borderWidth: 1,
    borderColor: '#1D273C',
  },
  modalTitleText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  modalBodyText: {
    fontSize: 13,
    color: '#7E8B9F',
    textAlign: 'center',
    lineHeight: 18,
    marginVertical: 10,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
    marginTop: 14,
  },
  modalBtnBase: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalInput: {
    backgroundColor: '#0D1424',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1D273C',
    color: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    marginBottom: 10,
  },
  pickImageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(46, 240, 126, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(46, 240, 126, 0.3)',
    borderRadius: 12,
    paddingVertical: 12,
    marginBottom: 10,
  },
  previewAttachedImage: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    marginBottom: 10,
    backgroundColor: '#1A2333',
  },

  // --------------------------------------------------------------------------
  // ESTILOS MONITOR CARDIOVASCULAR & RITMO CARDÍACO
  // --------------------------------------------------------------------------
  cardioHomeCard: {
    backgroundColor: '#121A2C',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1D273C',
    marginBottom: 16,
  },
  cardioHomeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  subtleIconBoxPulse: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(46, 240, 126, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(46, 240, 126, 0.25)',
  },
  cardioPillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1424',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1D273C',
  },
  cardioPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2EF07E',
    marginLeft: 6,
  },
  cardioSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1424',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#182236',
  },
  cardioSummaryItem: {
    flex: 1,
  },
  cardioSummaryLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardioSummaryValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardioSummaryDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#1E293B',
    marginHorizontal: 12,
  },
  cardioBpmBig: {
    fontSize: 20,
    fontWeight: '900',
    color: '#2EF07E',
  },
  cardioBpmUnit: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
  },
  cardioArrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#162033',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  cardioActivitiesScroll: {
    marginVertical: 10,
  },
  cardioActivityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1424',
    borderWidth: 1,
    borderColor: '#1D273C',
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 8,
  },
  cardioActivityChipActive: {
    backgroundColor: '#2EF07E',
    borderColor: '#2EF07E',
  },
  cardioActivityChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
    marginLeft: 6,
  },
  cardioActivityChipTextActive: {
    color: '#0B111E',
  },
  cardioPulseDisplayBox: {
    backgroundColor: '#080D18',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    marginVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(46, 240, 126, 0.2)',
  },
  cardioBigBpmText: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 4,
  },
  cardioBpmSubLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  cardioZoneBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  cardioZoneBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  cardioAdjusterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
    gap: 8,
  },
  cardioAdjustBtn: {
    backgroundColor: '#1A2333',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#263348',
  },
  cardioAdjustBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  cardioBpmInput: {
    backgroundColor: '#0D1424',
    borderWidth: 1,
    borderColor: '#2EF07E',
    borderRadius: 10,
    color: '#2EF07E',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    width: 64,
    paddingVertical: 6,
  },
  cardioLiveToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    marginVertical: 8,
  },

  // BARRA INFERIOR
  bottomTabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#070C16',
    borderTopWidth: 1,
    borderTopColor: '#141D2F',
    position: 'absolute',
    bottom: 0,
    width: '100%',
    paddingBottom: 22,
    paddingTop: 10,
  },
  tabBarItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    minWidth: 64,
  },
  tabBarLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 4,
  },
  tabBarLabelActive: {
    color: '#2EF07E',
    fontWeight: '800',
  },
});
