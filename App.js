import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Dimensions } from 'react-native';
import { Audio } from 'expo-av';

// Lista de palavras (Inglês ↔ Português)
const wordPairs = [
  { id: 1, en: 'Always', pt: 'Sempre' },
  { id: 2, en: 'Quickly', pt: 'Rapidamente' },
  { id: 3, en: 'Hungry', pt: 'Com fome' },
  { id: 4, en: 'Beautiful', pt: 'Bonito(a)' },
  { id: 5, en: 'Window', pt: 'Janela' },
  { id: 6, en: 'Travel', pt: 'Viajar' },
  { id: 7, en: 'Morning', pt: 'Manhã' },
  { id: 8, en: 'Strong', pt: 'Forte' },
  { id: 9, en: 'Garden', pt: 'Jardim' },
  { id: 10, en: 'Happy', pt: 'Feliz' },
];

// Gerar cartas embaralhadas
const generateCards = () => {
  const cards = [];
  wordPairs.forEach(pair => {
    cards.push({ id: pair.id * 2 - 1, text: pair.en, pairId: pair.id, flipped: false, matched: false });
    cards.push({ id: pair.id * 2, text: pair.pt, pairId: pair.id, flipped: false, matched: false });
  });
  return cards.sort(() => Math.random() - 0.5);
};

export default function App() {
  const [cards, setCards] = useState(generateCards());
  const [selected, setSelected] = useState([]);
  const [timeLeft, setTimeLeft] = useState(150); // 2:30 minutos
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const timerRef = useRef(null);

  // Função para tocar som de vitória
  const playWinSound = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require('./assets/11l-victory-1749704552668-358772.mp3')
      );
      await sound.playAsync();
    } catch (error) {
      console.log('Erro ao tocar som:', error);
    }
  };

  // Timer
  useEffect(() => {
    if (isTimerRunning && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      Alert.alert('⏰ Tempo esgotado!', 'Tente novamente.');
      setIsTimerRunning(false);
    }
    return () => clearTimeout(timerRef.current);
  }, [isTimerRunning, timeLeft]);

  // Checar cartas selecionadas
  useEffect(() => {
    if (selected.length === 2) {
      const [first, second] = selected;
      const firstCard = cards[first];
      const secondCard = cards[second];
      if (firstCard.pairId === secondCard.pairId && firstCard.id !== secondCard.id) {
        const updated = cards.map(card =>
          card.pairId === firstCard.pairId ? { ...card, matched: true } : card
        );
        setCards(updated);
        setSelected([]);
      } else {
        setTimeout(() => {
          const updated = cards.map((card, index) =>
            index === first || index === second ? { ...card, flipped: false } : card
          );
          setCards(updated);
          setSelected([]);
        }, 1000);
      }
    }
  }, [selected]);

  // Checar vitória
  useEffect(() => {
    if (cards.every(card => card.matched)) {
      Alert.alert('🎉 Parabéns!', 'Você combinou todas as palavras!');
      setIsTimerRunning(false);
      playWinSound();
    }
  }, [cards]);

  const handlePress = index => {
    if (!isTimerRunning || selected.length === 2 || cards[index].flipped || cards[index].matched)
      return;
    const updated = [...cards];
    updated[index].flipped = true;
    setCards(updated);
    setSelected([...selected, index]);
  };

  const resetGame = () => {
    setCards(generateCards());
    setSelected([]);
    setTimeLeft(150); // 2:30 minutos
    setIsTimerRunning(false);
  };

  const startTimer = () => {
    if (!isTimerRunning) {
      setIsTimerRunning(true);
    }
  };

  const formatTime = (seconds) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec < 10 ? '0' + sec : sec}`;
  };

  const { width } = Dimensions.get('window');
  const CARD_WIDTH = (width - 80) / 4;
  const CARD_HEIGHT = CARD_WIDTH * 0.7;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🧠 Jogo da Memória: Inglês & Português</Text>
      <View style={styles.grid}>
        {cards.map((card, index) => (
          <TouchableOpacity
            key={card.id}
            style={[
              styles.card,
              { width: CARD_WIDTH, height: CARD_HEIGHT },
              card.flipped || card.matched ? styles.cardFlipped : styles.cardBack,
            ]}
            onPress={() => handlePress(index)}
          >
            <Text style={styles.cardText}>
              {card.flipped || card.matched ? card.text : '?'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.timer}>⏱️ Tempo: {formatTime(timeLeft)}</Text>
      <TouchableOpacity style={styles.startButton} onPress={startTimer}>
        <Text style={styles.buttonText}>▶️ Iniciar</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={resetGame}>
        <Text style={styles.buttonText}>🔄 Reiniciar</Text>
      </TouchableOpacity>
    </View>
  );
}

// ====== Estilos fofinhos e simétricos ======
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    backgroundColor: '#f0f4f8',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    marginBottom: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: '100%',
  },
  card: {
    margin: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    padding: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 6,
  },
  cardBack: {
    backgroundColor: '#a0c4ff',
  },
  cardFlipped: {
    backgroundColor: '#800080',
  },
  cardText: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    color: '#fff',
  },
  timer: {
    marginTop: 20,
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  startButton: {
    marginTop: 15,
    padding: 16,
    backgroundColor: '#4caf50',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  button: {
    marginTop: 15,
    padding: 16,
    backgroundColor: '#ff6b6b',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
