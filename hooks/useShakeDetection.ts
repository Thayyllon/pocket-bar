import { useEffect, useRef } from 'react';
import { Accelerometer } from 'expo-sensors';

interface ShakeDetectionOptions {
  threshold?: number; // Sensibilidade do shake (padrão: 1.5)
  debounceTime?: number; // Tempo mínimo entre detecções (ms)
  onShake: () => void;
}

/**
 * Hook customizado para detectar quando o usuário chacoalha o dispositivo
 * Detecta movimentos bruscos nos eixos X e Y
 */
export function useShakeDetection({
  threshold = 1.5,
  debounceTime = 1000,
  onShake,
}: ShakeDetectionOptions) {
  const lastShakeTime = useRef<number>(0);
  const lastAcceleration = useRef<{ x: number; y: number; z: number } | null>(null);

  useEffect(() => {
    let subscription: { remove: () => void } | null = null;

    const startAccelerometer = async () => {
      // Verificar se o acelerômetro está disponível
      const isAvailable = await Accelerometer.isAvailableAsync();
      
      if (!isAvailable) {
        console.warn('Acelerômetro não disponível neste dispositivo');
        return;
      }

      // Configurar atualização a cada 100ms
      Accelerometer.setUpdateInterval(100);

      subscription = Accelerometer.addListener((accelerometerData) => {
        const { x, y, z } = accelerometerData;
        const now = Date.now();

        // Se não temos dados anteriores, apenas armazenamos
        if (!lastAcceleration.current) {
          lastAcceleration.current = { x, y, z };
          return;
        }

        // Calcular a diferença (aceleração) nos eixos X e Y
        const deltaX = Math.abs(x - lastAcceleration.current.x);
        const deltaY = Math.abs(y - lastAcceleration.current.y);
        const deltaZ = Math.abs(z - lastAcceleration.current.z);

        // Verificar se o movimento é brusco o suficiente
        const totalAcceleration = Math.sqrt(deltaX * deltaX + deltaY * deltaY + deltaZ * deltaZ);

        // Verificar se excedeu o threshold e se passou tempo suficiente desde o último shake
        if (totalAcceleration > threshold && now - lastShakeTime.current > debounceTime) {
          lastShakeTime.current = now;
          onShake();
        }

        // Atualizar valores anteriores
        lastAcceleration.current = { x, y, z };
      });
    };

    startAccelerometer();

    // Cleanup: remover subscription quando o componente desmontar
    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, [threshold, debounceTime, onShake]);
}

